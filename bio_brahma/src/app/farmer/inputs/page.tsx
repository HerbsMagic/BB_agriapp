import { createAdminClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth-session";
import { redirect } from "next/navigation";
import InputsClient from "./InputsClient";

export default async function FarmerInputsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const supabase = createAdminClient();

  // Fetch count of previous updates
  const { count: sentCount } = await supabase
    .from("query_messages")
    .select("*", { count: "exact", head: true })
    .eq("sender_id", session.userId);

  return <InputsClient />;
}
