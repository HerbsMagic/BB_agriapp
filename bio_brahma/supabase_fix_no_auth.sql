-- 1. Remove the link to Supabase Auth so we can manage users ourselves
ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_id_fkey;

-- 2. Disable RLS on all tables so our custom auth can work freely
-- (Since we are now using a custom JWT system)
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.plots DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.reminders DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.queries DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.query_messages DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.visits DISABLE ROW LEVEL SECURITY;
