"use server";

import { createAdminClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth-session";
import { revalidatePath } from "next/cache";

import { generateInitialReminders } from "@/lib/reminders-engine";

export async function addPlot(formData: FormData) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  const supabase = createAdminClient();

  const locationName = formData.get("location_name") as string;
  const sizeAcres = parseFloat(formData.get("size_acres") as string);
  const cropVariety = formData.get("crop_variety") as string;
  const plantationDate = formData.get("plantation_date") as string;
  const yieldTarget = formData.get("yield_target") as string || "70-80";
  const latitude = formData.get("latitude") ? parseFloat(formData.get("latitude") as string) : null;
  const longitude = formData.get("longitude") ? parseFloat(formData.get("longitude") as string) : null;

  const { count, error: countError } = await supabase
    .from("plots")
    .select("*", { count: "exact", head: true })
    .eq("farmer_id", session.userId);

  if (countError) {
    throw new Error("Failed to verify existing plots");
  }

  if (count !== null && count >= 2) {
    throw new Error("Maximum of 2 plots allowed");
  }

  const { data: newPlot, error } = await supabase.from("plots").insert([
    {
      farmer_id: session.userId,
      location_name: locationName,
      size_acres: sizeAcres,
      crop_variety: cropVariety,
      plantation_date: plantationDate || null,
      latitude: latitude,
      longitude: longitude
    },
  ]).select().single();

  if (error || !newPlot) {
    console.error("Error adding plot:", error);
    throw new Error("Failed to add plot");
  }

  // Auto-generate reminders if plantation date exists
  if (plantationDate) {
    try {
        await generateInitialReminders(newPlot.id, session.userId, plantationDate, yieldTarget);
    } catch (reminderErr) {
        console.error("Non-fatal: Failed to generate reminders:", reminderErr);
    }
  }

  revalidatePath("/farmer/dashboard");
  return { success: true, plotId: newPlot.id };
}

export async function sendFarmerUpdate(formData: FormData) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  const supabase = createAdminClient();
  const messageText = formData.get("message_text") as string;
  const imageFile = formData.get("image") as File | null;
  const videoFile = formData.get("video") as File | null;
  const audioFile = formData.get("audio") as File | null;

  // 1. Get or Create a General Query for this farmer
  let { data: query } = await supabase
    .from("queries")
    .select("id")
    .eq("farmer_id", session.userId)
    .eq("status", "pending")
    .limit(1)
    .single();

  if (!query) {
    const { data: newQuery, error: qErr } = await supabase
        .from("queries")
        .insert({ farmer_id: session.userId, status: "pending", issue_type: "General Update" })
        .select()
        .single();
    if (qErr) throw qErr;
    query = newQuery;
  }

  if (!query) {
    throw new Error("Could not initialize query session with advisor.");
  }

  // 2. Upload Files to Supabase Storage (Bucket: farmer-inputs)
  let imageUrl = null;
  let videoUrl = null;
  let audioUrl = null;

  const uploadFile = async (file: File, prefix: string) => {
    const ext = file.name.split('.').pop();
    const fileName = `${session.userId}/${prefix}_${Date.now()}.${ext}`;
    const { data, error } = await supabase.storage
        .from("farmer-inputs")
        .upload(fileName, file);
    if (error) throw error;
    return supabase.storage.from("farmer-inputs").getPublicUrl(data.path).data.publicUrl;
  };

  if (imageFile && imageFile.size > 0) imageUrl = await uploadFile(imageFile, "img");
  if (videoFile && videoFile.size > 0) videoUrl = await uploadFile(videoFile, "vid");
  if (audioFile && audioFile.size > 0) audioUrl = await uploadFile(audioFile, "aud");

  // 3. Save Message
  const { error: msgErr } = await supabase
    .from("query_messages")
    .insert({
        query_id: query.id,
        sender_id: session.userId,
        message_text: messageText,
        image_url: imageUrl,
        video_url: videoUrl,
        audio_url: audioUrl
    });

  if (msgErr) throw msgErr;

  revalidatePath("/farmer/dashboard");
  return { success: true };
}

export async function completeReminder(reminderId: string) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  const supabase = createAdminClient();

  const { error } = await supabase
    .from("reminders")
    .update({ status: "completed" })
    .eq("id", reminderId)
    .eq("farmer_id", session.userId);

  if (error) {
    console.error("Error completing reminder:", error);
    throw new Error("Failed to complete reminder");
  }

  revalidatePath("/farmer/dashboard");
}

export async function addReminder(formData: FormData) {
    const session = await getSession();
    if (!session) throw new Error("Unauthorized");
  
    const supabase = createAdminClient();
  
    const plotId = formData.get("plot_id") as string;
    const title = formData.get("title") as string;
    const dueDate = formData.get("due_date") as string;
    const type = formData.get("type") as string || "general";
  
    const { error } = await supabase.from("reminders").insert([
      {
        farmer_id: session.userId,
        plot_id: plotId || null,
        title: title,
        due_date: dueDate,
        type: type
      },
    ]);
  
    if (error) {
      console.error("Error adding reminder:", error);
      throw new Error("Failed to add reminder");
    }
  
    revalidatePath("/farmer/dashboard");
}
