import { createAdminClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth-session";
import { redirect } from "next/navigation";
import RemindersClient from "./RemindersClient";

export default async function RemindersPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const supabase = createAdminClient();

  // Get active plots
  const { data: plots } = await supabase
    .from("plots")
    .select("id, location_name")
    .eq("farmer_id", session.userId);

  if (!plots || plots.length === 0) {
    return (
        <div className="p-8 text-center">
            <p>Please setup a plot first.</p>
        </div>
    );
  }

  // Fetch all reminders for the farmer across all plots
  const { data: reminders } = await supabase
    .from("reminders")
    .select("*")
    .eq("farmer_id", session.userId)
    .order("due_date", { ascending: true });

  return <RemindersClient initialReminders={reminders || []} plots={plots} />;
}
