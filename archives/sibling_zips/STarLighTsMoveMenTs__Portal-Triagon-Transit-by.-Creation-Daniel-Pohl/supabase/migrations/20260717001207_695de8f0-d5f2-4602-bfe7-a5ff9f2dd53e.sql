
-- Move has_role to private schema so PostgREST does not expose it, and tighten the requests INSERT policy.

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;

-- Recreate has_role in the private schema
CREATE OR REPLACE FUNCTION private.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

REVOKE ALL ON FUNCTION private.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.has_role(uuid, public.app_role) TO authenticated, service_role;

-- Rewrite RLS policies to use private.has_role
DROP POLICY IF EXISTS "admins insert approved" ON public.approved_entities;
DROP POLICY IF EXISTS "admins read approved" ON public.approved_entities;
CREATE POLICY "admins insert approved" ON public.approved_entities
  FOR INSERT TO authenticated WITH CHECK (private.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "admins read approved" ON public.approved_entities
  FOR SELECT TO authenticated USING (private.has_role(auth.uid(), 'admin'::public.app_role));

DROP POLICY IF EXISTS "admins update requests" ON public.requests;
DROP POLICY IF EXISTS "admins read all requests" ON public.requests;
DROP POLICY IF EXISTS "anyone can submit a request" ON public.requests;
CREATE POLICY "admins update requests" ON public.requests
  FOR UPDATE TO authenticated
  USING (private.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (private.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "admins read all requests" ON public.requests
  FOR SELECT TO authenticated USING (private.has_role(auth.uid(), 'admin'::public.app_role));
-- Tightened INSERT policy: constrain type, require plausible email, cap fields, force fresh status.
CREATE POLICY "anyone can submit a request" ON public.requests
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    type IN ('user'::public.request_type, 'partner'::public.request_type, 'corporation'::public.request_type)
    AND submitter_email IS NOT NULL
    AND length(submitter_email) BETWEEN 3 AND 255
    AND submitter_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
    AND status = 'pending'::public.request_status
    AND reviewed_by IS NULL
    AND reviewed_at IS NULL
    AND coalesce(length(message), 0) <= 4000
    AND coalesce(length(entity_name), 0) <= 400
    AND coalesce(length(project_name), 0) <= 400
  );

DROP POLICY IF EXISTS "admins read all roles" ON public.user_roles;
DROP POLICY IF EXISTS "users read own roles" ON public.user_roles;
CREATE POLICY "admins read all roles" ON public.user_roles
  FOR SELECT TO authenticated USING (private.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "users read own roles" ON public.user_roles
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- Lock down the API-exposed public.has_role so signed-in users cannot invoke it via PostgREST.
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO service_role;
