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

    // 1. Get all farmers assigned to this advisor with their plots
    const { data: farmers, error: farmerErr } = await supabaseAdmin
      .from("users")
      .select(`
        id,
        full_name,
        phone_number,
        created_at,
        plots (
          id,
          location_name,
          size_acres,
          crop_variety,
          plantation_date,
          health_score,
          latitude,
          longitude
        )
      `)
      .eq("advisor_id", session.userId)
      .eq("role", "farmer")
      .order("created_at", { ascending: false });

    if (farmerErr) throw farmerErr;

    const farmerIds = farmers?.map(f => f.id) || [];

    // 2. Get pending query counts per farmer
    let queryCountMap: Record<string, number> = {};
    if (farmerIds.length > 0) {
      const { data: queries } = await supabaseAdmin
        .from("queries")
        .select("farmer_id, status")
        .in("farmer_id", farmerIds)
        .eq("status", "pending");

      if (queries) {
        queries.forEach(q => {
          queryCountMap[q.farmer_id] = (queryCountMap[q.farmer_id] || 0) + 1;
        });
      }
    }

    // 3. Get pending reminders count per farmer
    let reminderCountMap: Record<string, number> = {};
    if (farmerIds.length > 0) {
      const { data: reminders } = await supabaseAdmin
        .from("reminders")
        .select("farmer_id")
        .in("farmer_id", farmerIds)
        .eq("status", "pending")
        .gte("due_date", new Date().toISOString());

      if (reminders) {
        reminders.forEach(r => {
          reminderCountMap[r.farmer_id] = (reminderCountMap[r.farmer_id] || 0) + 1;
        });
      }
    }

    // 4. Enrich farmer data
    const enrichedFarmers = (farmers || []).map(farmer => {
      const plot = (farmer as any).plots?.[0];

      // Crop health = data completeness
      const fields = [plot?.location_name, plot?.size_acres, plot?.crop_variety, plot?.plantation_date];
      const filled = fields.filter(f => f !== null && f !== undefined && f !== "").length;
      const healthPercent = Math.round((filled / fields.length) * 100);

      // Days to harvest
      let daysToHarvest: string | number = "N/A";
      if (plot?.plantation_date) {
        const planted = new Date(plot.plantation_date);
        const harvestDate = new Date(planted);
        harvestDate.setMonth(harvestDate.getMonth() + 12);
        const today = new Date();
        const diffDays = Math.ceil((harvestDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        daysToHarvest = diffDays > 0 ? diffDays : "Ready";
      }

      return {
        id: farmer.id,
        full_name: farmer.full_name,
        phone_number: farmer.phone_number,
        created_at: farmer.created_at,
        plot: plot || null,
        health: healthPercent,
        status: healthPercent === 100 ? "Healthy" : healthPercent > 0 ? "Incomplete" : "Critical",
        daysToHarvest,
        pendingQueries: queryCountMap[farmer.id] || 0,
        pendingReminders: reminderCountMap[farmer.id] || 0
      };
    });

    return NextResponse.json(enrichedFarmers);
  } catch (error: any) {
    console.error("Error fetching advisor farmers:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
