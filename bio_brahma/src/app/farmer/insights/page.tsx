import { createAdminClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth-session";
import { redirect } from "next/navigation";
import InsightsClient from "./InsightsClient";

export default async function InsightsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const supabase = createAdminClient();

  // Get active plot coordinates
  const { data: plots } = await supabase
    .from("plots")
    .select("id, location_name, latitude, longitude")
    .eq("farmer_id", session.userId)
    .limit(1);

  const activePlot = plots?.[0] || null;

  return (
    <InsightsClient 
        plotName={activePlot?.location_name || "Plot 1"} 
        lat={activePlot?.latitude} 
        lon={activePlot?.longitude} 
    />
  );
}
