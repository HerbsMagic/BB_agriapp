import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getSession } from "@/lib/auth-session";

export const dynamic = 'force-dynamic';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "pm") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { farmerId, advisorId } = await request.json();

    if (!farmerId || !advisorId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Update the farmer with the advisor_id
    const { error } = await supabaseAdmin
      .from("users")
      .update({ advisor_id: advisorId })
      .eq("id", farmerId)
      .eq("pm_id", session.userId); // Safety: Ensure PM owns this farmer

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error assigning advisor:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
