import { createAdminClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth-session";
import { redirect } from "next/navigation";
import DashboardClient from "./DashboardClient";

export default async function FarmerDashboardPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const supabase = createAdminClient();

  // 1. Fetch plots for the user using our custom userId from session
  const { data: plots, error: plotsError } = await supabase
    .from("plots")
    .select("id, location_name, size_acres, crop_variety, health_score, plantation_date, latitude, longitude")
    .eq("farmer_id", session.userId)
    .order("created_at", { ascending: true });

  if (plotsError) {
    console.error("Error fetching plots:", plotsError);
  }

  // 2. Fetch upcoming reminders for the user
  const { data: reminders, error: remindersError } = await supabase
    .from("reminders")
    .select("id, title, description, due_date")
    .eq("farmer_id", session.userId)
    .eq("status", "pending")
    .order("due_date", { ascending: true })
    .limit(5);

  if (remindersError) {
    console.error("Error fetching reminders:", remindersError);
  }

  // 3. Fetch user profile
  const { data: userProfile, error: userProfileError } = await supabase
    .from("users")
    .select("full_name")
    .eq("id", session.userId)
    .single();

  if (userProfileError) {
    console.error("Error fetching user profile:", userProfileError);
  }

  return (
    <DashboardClient 
      plots={plots || []} 
      reminders={reminders || []} 
      userName={userProfile?.full_name || "Farmer"}
    />
  );
}
