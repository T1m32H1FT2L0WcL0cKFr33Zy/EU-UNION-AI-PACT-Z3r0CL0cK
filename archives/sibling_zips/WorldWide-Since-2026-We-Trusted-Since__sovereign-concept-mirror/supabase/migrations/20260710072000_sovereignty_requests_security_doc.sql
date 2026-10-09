-- Security documentation for sovereignty_requests table
-- This table intentionally has NO SELECT policy (fail-closed by default in RLS).
-- Public INSERT is allowed (with validation) for the sovereignty portal submissions.
-- All read operations must go through server-side functions using the service_role key,
-- never exposed to client-side code. This maintains the principle of least privilege.

COMMENT ON TABLE public.sovereignty_requests IS
  'Sovereignty requests portal — Public submissions via INSERT (validated), admin-only reads via service_role. No client-side SELECT policy (fail-closed). All reads must use supabaseAdmin server-side.';

-- No SELECT policy is intentionally omitted. If a SELECT policy is ever added, it must
-- restrict rows to authorized admins only (e.g., via service_role or a specific admin role),
-- never allowing public/anon read access to submitted request data.