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

    // 1. Get all farmers under this PM
    const { data: farmers, error: farmerError } = await supabaseAdmin
      .from("users")
      .select("id, full_name, phone_number, advisor_id")
      .eq("pm_id", session.userId)
      .eq("role", "farmer");

    if (farmerError) throw farmerError;
    const farmerIds = farmers.map(f => f.id);
    const farmerMap = farmers.reduce((acc, f) => ({ ...acc, [f.id]: f }), {} as any);

    // 2. Get all advisors to map names
    const { data: advisors } = await supabaseAdmin
      .from("users")
      .select("id, full_name")
      .eq("pm_id", session.userId)
      .eq("role", "advisor");
    const advisorMap = advisors?.reduce((acc, a) => ({ ...acc, [a.id]: a.full_name }), {} as any) || {};

    // 3. Get all queries for these farmers
    const { data: queries, error: qError } = await supabaseAdmin
      .from("queries")
      .select(`
        *,
        query_messages (
          id,
          message_text,
          image_url,
          video_url,
          audio_url,
          created_at,
          sender_id,
          sender:users (
            full_name,
            role
          )
        )
      `)
      .in("farmer_id", farmerIds)
      .order('created_at', { ascending: false });

    if (qError) throw qError;

    // 4. Transform and enrich
    const enrichedIssues = queries.map(q => {
      const farmer = farmerMap[q.farmer_id];
      const messages = q.query_messages || [];
      const lastMessage = messages[messages.length - 1];
      
      return {
        id: q.id,
        farmerName: farmer?.full_name || "Unknown Farmer",
        farmerPhone: farmer?.phone_number || "N/A",
        advisorName: advisorMap[farmer?.advisor_id] || "Unassigned",
        type: q.issue_type || "General Query",
        status: q.status, // 'pending' or 'resolved'
        description: lastMessage?.message_text || "No message content",
        createdAt: q.created_at,
        severity: q.status === "pending" ? "high" : "low", // Mock severity for now
        farmer_id: q.farmer_id,
        messages: messages.sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
      };
    });

    // 5. Calculate stats
    const stats = {
      open: enrichedIssues.filter(i => i.status === "pending").length,
      resolved: enrichedIssues.filter(i => i.status === "resolved").length,
      totalFarmers: farmers.length,
      activeFarmers: farmers.filter(f => enrichedIssues.some(i => i.farmer_id === f.id)).length
    };

    return NextResponse.json({ issues: enrichedIssues, stats });
  } catch (error: any) {
    console.error("Error fetching issues:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
