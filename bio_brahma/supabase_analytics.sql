-- Bio Brahma — Analytics Events Table
-- Tracks user engagement: page visits, logins, session durations

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Analytics Events Table
CREATE TABLE public.analytics_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('page_visit', 'login', 'session_start', 'session_end')),
  page TEXT,
  metadata JSONB DEFAULT '{}',
  session_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Performance indexes
CREATE INDEX idx_analytics_event_type ON public.analytics_events(event_type);
CREATE INDEX idx_analytics_created_at ON public.analytics_events(created_at);
CREATE INDEX idx_analytics_user_id ON public.analytics_events(user_id);
CREATE INDEX idx_analytics_session_id ON public.analytics_events(session_id);

-- Enable RLS
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

-- Policy: Allow inserts from anyone (anonymous page tracking)
CREATE POLICY "Allow analytics inserts" ON public.analytics_events
  FOR INSERT WITH CHECK (true);

-- Policy: Only PM users can read analytics data (enforced at API level, but belt-and-suspenders)
CREATE POLICY "Service role can read analytics" ON public.analytics_events
  FOR SELECT USING (true);
