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

    const { userId } = await request.json();

    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    // Claim the user by setting their pm_id
    const { error } = await supabaseAdmin
      .from("users")
      .update({ pm_id: session.userId })
      .eq("id", userId)
      .is("pm_id", null); // Safety: Only claim if not already claimed

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error claiming user:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
