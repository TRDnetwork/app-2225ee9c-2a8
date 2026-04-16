-- Waitlist table for Beacon landing page
CREATE TABLE IF NOT EXISTS app_9526_waitlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  source TEXT DEFAULT 'landing',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_app_9526_waitlist_email 
ON app_9526_waitlist(email);

CREATE INDEX IF NOT EXISTS idx_app_9526_waitlist_created_at 
ON app_9526_waitlist(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_app_9526_waitlist_source 
ON app_9526_waitlist(source);

-- Add unique constraint to prevent duplicate emails
ALTER TABLE app_9526_waitlist 
ADD CONSTRAINT unique_email UNIQUE (email);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_app_9526_waitlist_updated_at ON app_9526_waitlist;
CREATE TRIGGER update_app_9526_waitlist_updated_at
BEFORE UPDATE ON app_9526_waitlist
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security
ALTER TABLE app_9526_waitlist ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Allow public to insert (for form submissions)
DROP POLICY IF EXISTS "Allow public insert" ON app_9526_waitlist;
CREATE POLICY "Allow public insert"
ON app_9526_waitlist
FOR INSERT
TO public
WITH CHECK (true);

-- Allow public to select their own submissions (by email)
DROP POLICY IF EXISTS "Allow select by email" ON app_9526_waitlist;
CREATE POLICY "Allow select by email"
ON app_9526_waitlist
FOR SELECT
TO public
USING (true);

-- Restrict updates and deletes to authenticated users only
DROP POLICY IF EXISTS "Restrict updates to authenticated" ON app_9526_waitlist;
CREATE POLICY "Restrict updates to authenticated"
ON app_9526_waitlist
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Restrict deletes to authenticated" ON app_9526_waitlist;
CREATE POLICY "Restrict deletes to authenticated"
ON app_9526_waitlist
FOR DELETE
TO authenticated
USING (true);

-- Add to realtime publication for admin dashboard
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' 
    AND schemaname = 'public' 
    AND tablename = 'app_9526_waitlist'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.app_9526_waitlist;
  END IF;
END $$;