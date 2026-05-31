import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getSession } from "@/lib/auth-session";

export const dynamic = 'force-dynamic';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

/**
 * GET — Fetch all queries for farmers assigned to this advisor.
 */
export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "advisor") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 1. Get assigned farmers
    const { data: farmers, error: farmerErr } = await supabaseAdmin
      .from("users")
      .select("id, full_name, phone_number")
      .eq("advisor_id", session.userId)
      .eq("role", "farmer");

    if (farmerErr) throw farmerErr;
    const farmerIds = (farmers || []).map(f => f.id);
    const farmerMap = (farmers || []).reduce((acc: any, f) => {
      acc[f.id] = f;
      return acc;
    }, {});

    if (farmerIds.length === 0) {
      return NextResponse.json({ queries: [], stats: { open: 0, resolved: 0, total: 0 } });
    }

    // 2. Get all queries for these farmers with messages
    const { data: queries, error: qError } = await supabaseAdmin
      .from("queries")
      .select(`
        *,
        query_messages (
          id,
          sender_id,
          message_text,
          image_url,
          video_url,
          audio_url,
          created_at,
          sender:users (
            full_name,
            role
          )
        )
      `)
      .in("farmer_id", farmerIds)
      .order("created_at", { ascending: false });

    if (qError) throw qError;

    // 3. Enrich queries
    const enrichedQueries = (queries || []).map(q => {
      const farmer = farmerMap[q.farmer_id];
      const messages = (q.query_messages || []).sort(
        (a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );
      const lastMessage = messages[messages.length - 1];

      return {
        id: q.id,
        farmer_id: q.farmer_id,
        farmerName: farmer?.full_name || "Unknown",
        farmerPhone: farmer?.phone_number || "N/A",
        type: q.issue_type || "General Query",
        status: q.status,
        lastMessage: lastMessage?.message_text || "No messages",
        lastMessageTime: lastMessage?.created_at || q.created_at,
        hasMedia: !!(lastMessage?.image_url || lastMessage?.video_url || lastMessage?.audio_url),
        messageCount: messages.length,
        messages,
        createdAt: q.created_at
      };
    });

    const stats = {
      open: queries?.filter(q => q.status === "pending").length || 0,
      resolved: queries?.filter(q => q.status === "resolved").length || 0,
      total: queries?.length || 0
    };

    return NextResponse.json({ queries: enrichedQueries, stats, userId: session.userId });
  } catch (error: any) {
    console.error("Error fetching advisor queries:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

/**
 * POST — Reply to a query (text + optional photo) and optionally resolve it.
 * Body: FormData with fields: queryId, message, resolve (boolean string), image (File)
 */
export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "advisor") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const queryId = formData.get("queryId") as string;
    const message = formData.get("message") as string;
    const resolve = formData.get("resolve") === "true";
    const imageFile = formData.get("image") as File | null;
    const videoFile = formData.get("video") as File | null;
    const audioFile = formData.get("audio") as File | null;

    if (!queryId || !message) {
      return NextResponse.json({ error: "queryId and message are required" }, { status: 400 });
    }

    // Verify this query belongs to one of the advisor's farmers
    const { data: query } = await supabaseAdmin
      .from("queries")
      .select("farmer_id")
      .eq("id", queryId)
      .single();

    if (!query) {
      return NextResponse.json({ error: "Query not found" }, { status: 404 });
    }

    const { data: farmer } = await supabaseAdmin
      .from("users")
      .select("advisor_id")
      .eq("id", query.farmer_id)
      .single();

    if (!farmer || farmer.advisor_id !== session.userId) {
      return NextResponse.json({ error: "This query's farmer is not assigned to you" }, { status: 403 });
    }

    // Upload files
    let imageUrl = null;
    let videoUrl = null;
    let audioUrl = null;

    const uploadFile = async (file: File, prefix: string) => {
      const ext = file.name.split('.').pop();
      const fileName = `${session.userId}/${prefix}_${Date.now()}.${ext}`;
      const { data, error } = await supabaseAdmin.storage
        .from("farmer-inputs")
        .upload(fileName, file);
      if (error) throw error;
      return supabaseAdmin.storage.from("farmer-inputs").getPublicUrl(data.path).data.publicUrl;
    };

    if (imageFile && imageFile.size > 0) imageUrl = await uploadFile(imageFile, "advisor_img");
    if (videoFile && videoFile.size > 0) videoUrl = await uploadFile(videoFile, "advisor_vid");
    if (audioFile && audioFile.size > 0) audioUrl = await uploadFile(audioFile, "advisor_aud");

    // 1. Insert the reply message
    const { error: msgError } = await supabaseAdmin
      .from("query_messages")
      .insert({
        query_id: queryId,
        sender_id: session.userId,
        message_text: message,
        image_url: imageUrl,
        video_url: videoUrl,
        audio_url: audioUrl
      });

    if (msgError) throw msgError;

    // 2. Link advisor to query if not already linked
    await supabaseAdmin
      .from("queries")
      .update({ advisor_id: session.userId })
      .eq("id", queryId)
      .is("advisor_id", null);

    // 3. Resolve if requested
    if (resolve) {
      const { error: resolveErr } = await supabaseAdmin
        .from("queries")
        .update({ status: "resolved" })
        .eq("id", queryId);
      if (resolveErr) throw resolveErr;
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error replying to query:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
