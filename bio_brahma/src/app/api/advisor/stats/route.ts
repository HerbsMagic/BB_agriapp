import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getSession } from "@/lib/auth-session";

export const dynamic = 'force-dynamic';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "advisor") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const advisorId = session.userId;

    const { data: advisorUser } = await supabaseAdmin
      .from("users")
      .select("full_name")
      .eq("id", advisorId)
      .single();
    const userName = advisorUser?.full_name || "Advisor";

    // 1. Get assigned farmers
    const { data: farmers, error: farmerErr } = await supabaseAdmin
      .from("users")
      .select("id")
      .eq("advisor_id", advisorId)
      .eq("role", "farmer");

    if (farmerErr) throw farmerErr;
    const farmerIds = farmers?.map(f => f.id) || [];
    const totalFarmers = farmerIds.length;

    // 2. Get queries for assigned farmers
    const fortyEightHoursAgo = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();

    let pendingQueries = 0;
    let overdueQueries = 0;

    if (farmerIds.length > 0) {
      const { count: pending } = await supabaseAdmin
        .from("queries")
        .select("*", { count: "exact", head: true })
        .in("farmer_id", farmerIds)
        .eq("status", "pending");

      pendingQueries = pending || 0;

      const { count: overdue } = await supabaseAdmin
        .from("queries")
        .select("*", { count: "exact", head: true })
        .in("farmer_id", farmerIds)
        .eq("status", "pending")
        .lt("created_at", fortyEightHoursAgo);

      overdueQueries = overdue || 0;
    }

    // 3. Get visits this month
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const { count: visitsThisMonth } = await supabaseAdmin
      .from("advisor_visits")
      .select("*", { count: "exact", head: true })
      .eq("advisor_id", advisorId)
      .gte("visit_date", startOfMonth.toISOString());

    const { count: totalVisits } = await supabaseAdmin
      .from("advisor_visits")
      .select("*", { count: "exact", head: true })
      .eq("advisor_id", advisorId);

    // 4. Calculate avg crop health (data completeness proxy)
    let avgHealth = 0;
    if (farmerIds.length > 0) {
      const { data: plots } = await supabaseAdmin
        .from("plots")
        .select("location_name, size_acres, crop_variety, plantation_date")
        .in("farmer_id", farmerIds);

      if (plots && plots.length > 0) {
        const totalHealth = plots.reduce((acc, plot) => {
          const fields = [plot.location_name, plot.size_acres, plot.crop_variety, plot.plantation_date];
          const filled = fields.filter(f => f !== null && f !== undefined && f !== "").length;
          return acc + (filled / fields.length) * 100;
        }, 0);
        avgHealth = Math.round(totalHealth / plots.length);
      }
    }

    // 5. Next reminder for any assigned farmer
    let nextReminder = null;
    if (farmerIds.length > 0) {
      const { data: reminder } = await supabaseAdmin
        .from("reminders")
        .select("id, title, due_date, farmer_id")
        .in("farmer_id", farmerIds)
        .eq("status", "pending")
        .gte("due_date", new Date().toISOString())
        .order("due_date", { ascending: true })
        .limit(1)
        .single();

      nextReminder = reminder;
    }

    // 6. Build alerts
    const alerts: string[] = [];
    if (overdueQueries > 0) alerts.push(`${overdueQueries} queries overdue >48 hrs`);
    if (totalFarmers === 0) alerts.push("No farmers assigned to you yet");

    return NextResponse.json({
      userName,
      totalFarmers,
      pendingQueries,
      overdueQueries,
      visitsThisMonth: visitsThisMonth || 0,
      totalVisits: totalVisits || 0,
      avgHealth,
      nextReminder,
      alerts
    });
  } catch (error: any) {
    console.error("Error fetching advisor stats:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
