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

    // Fetch farmers under this PM, including their plots
    // We join 'users' (farmers) with 'plots' and also include the assigned advisor (from users table)
    const { data: farmers, error } = await supabaseAdmin
      .from("users")
      .select(`
        *,
        plots (*)
      `)
      .eq("role", "farmer")
      .eq("pm_id", session.userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Fetch advisors for mapping (optional but helpful for display)
    const { data: advisors } = await supabaseAdmin
      .from("users")
      .select("id, full_name")
      .eq("role", "advisor")
      .eq("pm_id", session.userId);

    const advisorMap = advisors?.reduce((acc: any, adv) => {
      acc[adv.id] = adv.full_name;
      return acc;
    }, {});

    // Enriched data
    const enrichedFarmers = farmers.map(farmer => {
      const plot = farmer.plots?.[0];
      
      // Calculate real health based on field completeness
      const fields = [plot?.location_name, plot?.size_acres, plot?.crop_variety, plot?.plantation_date];
      const filledFields = fields.filter(f => f !== null && f !== undefined && f !== "").length;
      const healthPercent = Math.round((filledFields / fields.length) * 100);
      
      return {
        ...farmer,
        advisor_name: advisorMap?.[farmer.advisor_id] || "Unassigned",
        health: healthPercent || 0,
        status: healthPercent === 100 ? "Healthy" : healthPercent > 0 ? "Incomplete" : "Critical"
      };
    });


    return NextResponse.json(enrichedFarmers);
  } catch (error: any) {
    console.error("Error fetching PM farmers:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
