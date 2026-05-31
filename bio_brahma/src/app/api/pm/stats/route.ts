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
    if (!session || session.role !== "pm") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const pmId = session.userId;

    const { data: pmUser } = await supabaseAdmin
      .from("users")
      .select("full_name")
      .eq("id", pmId)
      .single();
    const userName = pmUser?.full_name || "Project Manager";

    // 1. Get counts
    const { count: totalFarmers } = await supabaseAdmin
      .from("users")
      .select("*", { count: "exact", head: true })
      .eq("pm_id", pmId)
      .eq("role", "farmer");

    const { count: totalAdvisors } = await supabaseAdmin
      .from("users")
      .select("*", { count: "exact", head: true })
      .eq("pm_id", pmId)
      .eq("role", "advisor");

    // 2. Get Overdue Queries
    const { data: farmers } = await supabaseAdmin
      .from("users")
      .select("id")
      .eq("pm_id", pmId)
      .eq("role", "farmer");
    
    const farmerIds = farmers?.map(f => f.id) || [];
    
    const fortyEightHoursAgo = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();
    const { count: overdueQueries } = await supabaseAdmin
      .from("queries")
      .select("*", { count: "exact", head: true })
      .in("farmer_id", farmerIds)
      .eq("status", "pending")
      .lt("created_at", fortyEightHoursAgo);

    // 3. Calculate Avg Crop Health
    const { data: plots } = await supabaseAdmin
      .from("plots")
      .select("location_name, size_acres, crop_variety, plantation_date")
      .in("farmer_id", farmerIds);

    let avgHealth = 0;
    if (plots && plots.length > 0) {
      const totalHealth = plots.reduce((acc, plot) => {
        const fields = [plot.location_name, plot.size_acres, plot.crop_variety, plot.plantation_date];
        const filled = fields.filter(f => f !== null && f !== undefined && f !== "").length;
        return acc + (filled / fields.length) * 100;
      }, 0);
      avgHealth = Math.round(totalHealth / plots.length);
    }

    return NextResponse.json({
      userName,
      totalFarmers: totalFarmers || 0,
      totalAdvisors: totalAdvisors || 0,
      overdueQueries: overdueQueries || 0,
      avgHealth: avgHealth || 0,
      recentAlerts: [
        overdueQueries && overdueQueries > 0 ? `${overdueQueries} queries overdue >48 hrs` : null,
        totalFarmers === 0 ? "No farmers assigned to your project yet" : null
      ].filter(Boolean)
    });
  } catch (error: any) {
    console.error("Error fetching dashboard stats:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
