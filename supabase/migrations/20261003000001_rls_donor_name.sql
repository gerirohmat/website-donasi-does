-- RLS Policies for donor_name protection
-- Run this migration before enabling live mode

-- Drop existing policies if any (for clean slate)
DROP POLICY IF EXISTS "Admin can read donation_requests with donor_name" ON donation_requests;
DROP POLICY IF EXISTS "Public cannot read donor_name" ON donation_requests;

-- Enable RLS on donation_requests table
ALTER TABLE donation_requests ENABLE ROW LEVEL SECURITY;

-- Policy: Admin can read all fields including donor_name
CREATE POLICY "Admin can read donation_requests with donor_name"
ON donation_requests FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM admin_profiles 
    WHERE admin_profiles.user_id = auth.uid() 
    AND admin_profiles.aktif = true
  )
);

-- Policy: Public can insert donation_requests (no read access)
CREATE POLICY "Public can create donation_requests"
ON donation_requests FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Policy: Prevent public from reading any donation_requests
-- This ensures donor_name and other sensitive data are not exposed
CREATE POLICY "Public cannot read donation_requests"
ON donation_requests FOR SELECT
TO anon
USING (false);

-- Note: This migration assumes admin_profiles table exists and is properly configured
-- Verify admin_profiles.user_id references auth.users(id) before applying
