import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getSession } from "@/lib/auth-session";

/**
 * POST — PM can reply to queries but CANNOT resolve them.
 * Only advisors can close/resolve queries.
 */
export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "pm") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const queryId = formData.get("queryId") as string;
    const message = formData.get("message") as string;
    const resolve = formData.get("resolve") === "true";
    const imageFile = formData.get("image") as File | null;
    const videoFile = formData.get("video") as File | null;
    const audioFile = formData.get("audio") as File | null;

    // ─── ENFORCE: Only advisors can resolve queries ───
    if (resolve) {
      return NextResponse.json(
        { error: "Only advisors can close/resolve queries. Please ask the assigned advisor to resolve this." },
        { status: 403 }
      );
    }

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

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

    if (imageFile && imageFile.size > 0) imageUrl = await uploadFile(imageFile, "pm_img");
    if (videoFile && videoFile.size > 0) videoUrl = await uploadFile(videoFile, "pm_vid");
    if (audioFile && audioFile.size > 0) audioUrl = await uploadFile(audioFile, "pm_aud");

    // Add the reply to query_messages (PM can still reply, just not resolve)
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

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error replying to issue:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
