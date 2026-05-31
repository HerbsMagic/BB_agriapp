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
    if (!session || session.role !== "farmer") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 1. Get the latest query (pending or most recent)
    const { data: query } = await supabaseAdmin
      .from("queries")
      .select("id")
      .eq("farmer_id", session.userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (!query) {
      return NextResponse.json({ messages: [] });
    }

    // 2. Get all messages for this query
    const { data: messages, error } = await supabaseAdmin
      .from("query_messages")
      .select(`
        *,
        sender:users (
          full_name,
          role
        )
      `)
      .eq("query_id", query.id)
      .order("created_at", { ascending: true });

    if (error) throw error;

    return NextResponse.json({ 
      messages: messages || [],
      userId: session.userId
    });
  } catch (error: any) {
    console.error("Error fetching chat:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
