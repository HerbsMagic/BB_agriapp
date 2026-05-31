import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getSession } from "@/lib/auth-session";

export const dynamic = 'force-dynamic';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

/**
 * POST — Track an analytics event.
 * Body: { event_type, page?, metadata?, session_id? }
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { event_type, page, metadata, session_id } = body;

    if (!event_type) {
      return NextResponse.json({ error: "event_type is required" }, { status: 400 });
    }

    // Get user ID if logged in (optional — anonymous visits are also tracked)
    let userId: string | null = null;
    try {
      const session = await getSession();
      if (session?.userId) {
        userId = session.userId;
      }
    } catch {
      // No session — track as anonymous
    }

    const { error } = await supabaseAdmin
      .from("analytics_events")
      .insert({
        user_id: userId,
        event_type,
        page: page || null,
        metadata: metadata || {},
        session_id: session_id || null,
      });

    if (error) {
      console.error("Analytics tracking error:", error);
      // Don't fail the user experience for analytics errors
      return NextResponse.json({ tracked: false });
    }

    return NextResponse.json({ tracked: true });
  } catch (error: any) {
    // Silently fail — analytics should never break the user experience
    console.error("Analytics error:", error);
    return NextResponse.json({ tracked: false });
  }
}
