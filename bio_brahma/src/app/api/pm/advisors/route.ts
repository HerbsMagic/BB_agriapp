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

    // 1. Fetch all advisors under this PM
    const { data: advisors, error: advError } = await supabaseAdmin
      .from("users")
      .select("id, full_name, phone_number")
      .eq("role", "advisor")
      .eq("pm_id", session.userId);

    if (advError) throw advError;

    // 2. Fetch all farmers under this PM to count assignments
    const { data: farmers, error: farmerError } = await supabaseAdmin
      .from("users")
      .select("id, advisor_id")
      .eq("role", "farmer")
      .eq("pm_id", session.userId);

    if (farmerError) throw farmerError;

    // 3. Fetch all queries for these farmers to calculate real activity
    const farmerIds = farmers.map(f => f.id);
    const { data: queries } = await supabaseAdmin
      .from("queries")
      .select("id, farmer_id, status, created_at")
      .in("farmer_id", farmerIds);

    // 4. Fetch real visit data from advisor_visits table
    const advisorIds = advisors.map(a => a.id);
    const { data: visits } = await supabaseAdmin
      .from("advisor_visits")
      .select("advisor_id")
      .in("advisor_id", advisorIds);

    // 5. Map activity stats
    const enrichedAdvisors = advisors.map(adv => {
      const myFarmers = farmers.filter(f => f.advisor_id === adv.id);
      const myFarmerIds = myFarmers.map(f => f.id);
      
      const myQueries = (queries || []).filter(q => myFarmerIds.includes(q.farmer_id));
      const pendingQueries = myQueries.filter(q => q.status === 'pending');
      
      // Calculate overdue (older than 48 hours)
      const fortyEightHoursAgo = new Date(Date.now() - 48 * 60 * 60 * 1000);
      const overdueQueries = pendingQueries.filter(q => new Date(q.created_at) < fortyEightHoursAgo);

      // Real visit count from advisor_visits table
      const visitsCompleted = (visits || []).filter(v => v.advisor_id === adv.id).length;

      return {
        ...adv,
        farmersAssigned: myFarmers.length,
        pendingQueries: pendingQueries.length,
        overdueQueries: overdueQueries.length,
        visitsCompleted,
        visitsTotal: myFarmers.length,
      };
    });

    return NextResponse.json(enrichedAdvisors);
  } catch (error: any) {
    console.error("Error fetching advisor stats:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
