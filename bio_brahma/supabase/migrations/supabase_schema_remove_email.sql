-- Drop email column from public.users table
ALTER TABLE public.users DROP COLUMN IF EXISTS email;

-- Drop the old SMTP OTP verifications table as it is no longer needed
DROP TABLE IF EXISTS public.otp_verifications;
