-- Bio Brahma — Add 3-Window Reminder Notification Columns
-- Adds support for: 1 day before, 2 hours before, and on-time notifications

-- Notification preference flags (what the farmer wants)
ALTER TABLE public.reminders ADD COLUMN IF NOT EXISTS notify_before_2_hours BOOLEAN DEFAULT false;
ALTER TABLE public.reminders ADD COLUMN IF NOT EXISTS notify_on_time BOOLEAN DEFAULT false;

-- Sent tracking flags (prevent duplicate notifications per window)
ALTER TABLE public.reminders ADD COLUMN IF NOT EXISTS notification_sent_1_day BOOLEAN DEFAULT false;
ALTER TABLE public.reminders ADD COLUMN IF NOT EXISTS notification_sent_2_hours BOOLEAN DEFAULT false;
ALTER TABLE public.reminders ADD COLUMN IF NOT EXISTS notification_sent_on_time BOOLEAN DEFAULT false;

-- Migrate existing data: copy old notification_sent to the new 1_day column
UPDATE public.reminders 
SET notification_sent_1_day = notification_sent 
WHERE notification_sent = true;
