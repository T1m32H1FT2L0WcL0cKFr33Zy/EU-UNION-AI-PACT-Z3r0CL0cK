-- Invite portal authentication and approval workflow
-- Compliant with EU AI Act, Digital Act, and Ethics Guidelines

CREATE TABLE public.invite_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_email text NOT NULL,
  company_name text NOT NULL,
  contact_person text NOT NULL,
  invite_token text NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(32), 'hex'),
  email_verified boolean NOT NULL DEFAULT false,
  email_verified_at timestamptz,
  admin_approved boolean NOT NULL DEFAULT false,
  admin_approved_at timestamptz,
  admin_notes text,
  status text NOT NULL DEFAULT 'pending_email' CHECK (status IN ('pending_email', 'pending_admin', 'approved', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- RLS Policies
ALTER TABLE public.invite_requests ENABLE ROW LEVEL SECURITY;

-- Anyone can insert an invite request
CREATE POLICY "Anyone can request invite"
  ON public.invite_requests FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Only service role can read/manage (admin access via server functions)
CREATE POLICY "Service role has full access"
  ON public.invite_requests FOR ALL
  TO service_role
  USING (true);

-- Function to update timestamp
CREATE OR REPLACE FUNCTION public.update_invite_requests_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_invite_requests_updated_at
  BEFORE UPDATE ON public.invite_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.update_invite_requests_updated_at();

-- Index for faster lookups
CREATE INDEX idx_invite_requests_email ON public.invite_requests(business_email);
CREATE INDEX idx_invite_requests_token ON public.invite_requests(invite_token);
CREATE INDEX idx_invite_requests_status ON public.invite_requests(status);