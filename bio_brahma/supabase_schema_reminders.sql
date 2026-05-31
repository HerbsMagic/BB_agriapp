-- Add plantation_date to plots table
ALTER TABLE public.plots ADD COLUMN IF NOT EXISTS plantation_date DATE;

-- Create Reminders Table
CREATE TABLE IF NOT EXISTS public.reminders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  farmer_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  plot_id UUID REFERENCES public.plots(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  due_date TIMESTAMP WITH TIME ZONE NOT NULL,
  status TEXT CHECK (status IN ('pending', 'completed', 'missed')) DEFAULT 'pending',
  type TEXT CHECK (type IN ('irrigation', 'fertilizer', 'harvest', 'pest_control', 'general')) DEFAULT 'general',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS on reminders
ALTER TABLE public.reminders ENABLE ROW LEVEL SECURITY;

-- Policy: Farmers can view and update their own reminders
CREATE POLICY "Farmers can view own reminders" ON public.reminders FOR SELECT USING (auth.uid() = farmer_id);
CREATE POLICY "Farmers can update own reminders" ON public.reminders FOR UPDATE USING (auth.uid() = farmer_id);
CREATE POLICY "Farmers can insert own reminders" ON public.reminders FOR INSERT WITH CHECK (auth.uid() = farmer_id);
CREATE POLICY "Farmers can delete own reminders" ON public.reminders FOR DELETE USING (auth.uid() = farmer_id);
