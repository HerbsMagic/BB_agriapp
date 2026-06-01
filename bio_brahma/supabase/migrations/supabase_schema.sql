-- Bio Brahma V1 - Supabase Initial Schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users Table (Extends Supabase Auth)
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT CHECK (role IN ('farmer', 'advisor', 'pm')) NOT NULL,
  full_name TEXT NOT NULL,
  phone_number TEXT UNIQUE NOT NULL,
  region TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS on users
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Plots Table
CREATE TABLE public.plots (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  farmer_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  location_name TEXT NOT NULL,
  size_acres DECIMAL NOT NULL,
  crop_variety TEXT NOT NULL,
  health_score INTEGER DEFAULT 100,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.plots ENABLE ROW LEVEL SECURITY;

-- Queries (Farmer to Advisor)
CREATE TABLE public.queries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  farmer_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  advisor_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  status TEXT CHECK (status IN ('pending', 'resolved')) DEFAULT 'pending',
  issue_type TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.queries ENABLE ROW LEVEL SECURITY;

-- Query Messages (Thread)
CREATE TABLE public.query_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  query_id UUID REFERENCES public.queries(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  message_text TEXT,
  audio_url TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.query_messages ENABLE ROW LEVEL SECURITY;

-- Visits
CREATE TABLE public.visits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  advisor_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  farmer_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  scheduled_time TIMESTAMP WITH TIME ZONE NOT NULL,
  status TEXT CHECK (status IN ('scheduled', 'completed', 'missed')) DEFAULT 'scheduled',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.visits ENABLE ROW LEVEL SECURITY;

-- Basic RLS Policies (Draft)
-- Farmers can see their own data
CREATE POLICY "Farmers can view own plots" ON public.plots FOR SELECT USING (auth.uid() = farmer_id);
CREATE POLICY "Farmers can view own queries" ON public.queries FOR SELECT USING (auth.uid() = farmer_id);
CREATE POLICY "Users can view their own profile" ON public.users FOR SELECT USING (auth.uid() = id);

-- Realtime Setup
alter publication supabase_realtime add table public.queries;
alter publication supabase_realtime add table public.query_messages;
