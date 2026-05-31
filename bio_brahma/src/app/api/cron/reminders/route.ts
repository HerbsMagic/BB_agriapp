import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import webpush from "web-push";

export const dynamic = "force-dynamic";

/**
 * Sends push notifications for 3 reminder windows:
 * 1. 1 day before (24h window) — "Tomorrow"
 * 2. 2 hours before — "In 2 hours"
 * 3. On time — "Now"
 */
export async function GET(req: Request) {
  // Setup web-push at request time (env vars aren't available at build time)
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT || "mailto:noreply@example.com",
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || "",
    process.env.VAPID_PRIVATE_KEY || ""
  );

  // Verify cron secret if needed (Vercel uses CRON_SECRET)
  const authHeader = req.headers.get("authorization");
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminClient();
  const now = new Date();
  let totalSent = 0;

  // ──────────────────────────────────────────────
  // WINDOW 1: 1 DAY BEFORE (tomorrow's reminders)
  // ──────────────────────────────────────────────
  const tomorrowStart = new Date(now);
  tomorrowStart.setDate(tomorrowStart.getDate() + 1);
  tomorrowStart.setHours(0, 0, 0, 0);
  const tomorrowEnd = new Date(tomorrowStart);
  tomorrowEnd.setHours(23, 59, 59, 999);

  const { data: dayBeforeReminders } = await supabase
    .from("reminders")
    .select("id, farmer_id, title, description, due_date, plot_id")
    .eq("notify_before_1_day", true)
    .eq("notification_sent_1_day", false)
    .gte("due_date", tomorrowStart.toISOString())
    .lte("due_date", tomorrowEnd.toISOString())
    .neq("status", "completed");

  if (dayBeforeReminders && dayBeforeReminders.length > 0) {
    const sent = await sendNotifications(
      supabase,
      dayBeforeReminders,
      "Tomorrow",
      "You have a task due tomorrow.",
      "notification_sent_1_day"
    );
    totalSent += sent;
  }

  // ──────────────────────────────────────────────
  // WINDOW 2: 2 HOURS BEFORE
  // ──────────────────────────────────────────────
  const twoHoursFromNow = new Date(now.getTime() + 2 * 60 * 60 * 1000);
  const twoHoursWindowStart = new Date(twoHoursFromNow);
  twoHoursWindowStart.setMinutes(twoHoursWindowStart.getMinutes() - 30);
  const twoHoursWindowEnd = new Date(twoHoursFromNow);
  twoHoursWindowEnd.setMinutes(twoHoursWindowEnd.getMinutes() + 30);

  const { data: twoHourReminders } = await supabase
    .from("reminders")
    .select("id, farmer_id, title, description, due_date, plot_id")
    .eq("notify_before_2_hours", true)
    .eq("notification_sent_2_hours", false)
    .gte("due_date", twoHoursWindowStart.toISOString())
    .lte("due_date", twoHoursWindowEnd.toISOString())
    .neq("status", "completed");

  if (twoHourReminders && twoHourReminders.length > 0) {
    const sent = await sendNotifications(
      supabase,
      twoHourReminders,
      "In 2 Hours",
      "You have a task due in 2 hours.",
      "notification_sent_2_hours"
    );
    totalSent += sent;
  }

  // ──────────────────────────────────────────────
  // WINDOW 3: ON TIME (due now — within ±30 min)
  // ──────────────────────────────────────────────
  const onTimeStart = new Date(now);
  onTimeStart.setMinutes(onTimeStart.getMinutes() - 30);
  const onTimeEnd = new Date(now);
  onTimeEnd.setMinutes(onTimeEnd.getMinutes() + 30);

  const { data: onTimeReminders } = await supabase
    .from("reminders")
    .select("id, farmer_id, title, description, due_date, plot_id")
    .eq("notify_on_time", true)
    .eq("notification_sent_on_time", false)
    .gte("due_date", onTimeStart.toISOString())
    .lte("due_date", onTimeEnd.toISOString())
    .neq("status", "completed");

  if (onTimeReminders && onTimeReminders.length > 0) {
    const sent = await sendNotifications(
      supabase,
      onTimeReminders,
      "Now",
      "This task is due right now!",
      "notification_sent_on_time"
    );
    totalSent += sent;
  }

  return NextResponse.json({
    success: true,
    sentCount: totalSent,
    windows: {
      dayBefore: dayBeforeReminders?.length || 0,
      twoHours: twoHourReminders?.length || 0,
      onTime: onTimeReminders?.length || 0,
    },
  });
}

/**
 * Helper: sends push notifications for a batch of reminders and marks them sent.
 */
async function sendNotifications(
  supabase: any,
  reminders: any[],
  timeLabel: string,
  defaultBody: string,
  sentColumn: string
): Promise<number> {
  const farmerIds = [...new Set(reminders.map((r) => r.farmer_id))];
  const { data: subscriptions } = await supabase
    .from("push_subscriptions")
    .select("user_id, endpoint, p256dh, auth")
    .in("user_id", farmerIds);

  const sentReminderIds: string[] = [];

  for (const reminder of reminders) {
    const userSubs = subscriptions?.filter((s: any) => s.user_id === reminder.farmer_id) || [];
    let notificationSentToAtLeastOneDevice = false;

    for (const sub of userSubs) {
      const pushSubscription = {
        endpoint: sub.endpoint,
        keys: {
          p256dh: sub.p256dh,
          auth: sub.auth,
        },
      };

      const payload = JSON.stringify({
        title: `⏰ ${timeLabel}: ${reminder.title}`,
        body: reminder.description || defaultBody,
        data: {
          url: "/farmer/reminders",
        },
      });

      try {
        await webpush.sendNotification(pushSubscription, payload);
        notificationSentToAtLeastOneDevice = true;
      } catch (err: any) {
        if (err.statusCode === 404 || err.statusCode === 410) {
          console.log("Subscription expired, removing endpoint:", sub.endpoint);
          await supabase.from("push_subscriptions").delete().eq("endpoint", sub.endpoint);
        } else {
          console.error("Error sending push notification:", err);
        }
      }
    }

    if (notificationSentToAtLeastOneDevice || userSubs.length > 0) {
      sentReminderIds.push(reminder.id);
    }
  }

  // Mark notifications as sent
  if (sentReminderIds.length > 0) {
    await supabase
      .from("reminders")
      .update({ [sentColumn]: true })
      .in("id", sentReminderIds);
  }

  return sentReminderIds.length;
}
