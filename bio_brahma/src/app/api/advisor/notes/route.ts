import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getSession } from "@/lib/auth-session";

export const dynamic = 'force-dynamic';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

/**
 * GET — Fetch advisor's private notes for a specific farmer.
 * Query param: farmer_id (required)
 */
export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "advisor") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const farmerId = searchParams.get("farmer_id");

    if (!farmerId) {
      return NextResponse.json({ error: "farmer_id is required" }, { status: 400 });
    }

    const { data: notes, error } = await supabaseAdmin
      .from("advisor_notes")
      .select("*")
      .eq("advisor_id", session.userId)
      .eq("farmer_id", farmerId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json(notes || []);
  } catch (error: unknown) {
    console.error("Error fetching advisor notes:", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
  }
}

/**
 * POST — Add a private note about a farmer.
 * Body JSON: { farmer_id, note_text }
 */
export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "advisor") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { farmer_id, note_text } = await request.json();

    if (!farmer_id || !note_text) {
      return NextResponse.json({ error: "farmer_id and note_text are required" }, { status: 400 });
    }

    // Verify the farmer is assigned to this advisor
    const { data: farmer } = await supabaseAdmin
      .from("users")
      .select("advisor_id")
      .eq("id", farmer_id)
      .single();

    if (!farmer || farmer.advisor_id !== session.userId) {
      return NextResponse.json({ error: "This farmer is not assigned to you" }, { status: 403 });
    }

    const { data: note, error } = await supabaseAdmin
      .from("advisor_notes")
      .insert({
        advisor_id: session.userId,
        farmer_id: farmer_id,
        note_text: note_text
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, note });
  } catch (error: unknown) {
    console.error("Error adding advisor note:", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
  }
}
