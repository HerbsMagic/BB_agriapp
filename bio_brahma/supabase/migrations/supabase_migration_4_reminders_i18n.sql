-- Bio Brahma — Add Marathi Translation Columns to Reminders
-- Adds title_mr and description_mr to store Marathi translations directly in the database

ALTER TABLE public.reminders ADD COLUMN IF NOT EXISTS title_mr TEXT;
ALTER TABLE public.reminders ADD COLUMN IF NOT EXISTS description_mr TEXT;

-- For existing records, we can leave them null and the frontend will fallback to the English title/description
