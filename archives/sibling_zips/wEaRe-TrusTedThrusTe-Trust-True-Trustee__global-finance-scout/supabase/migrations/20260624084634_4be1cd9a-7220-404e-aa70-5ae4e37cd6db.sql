
DROP POLICY IF EXISTS "Authenticated users can insert entities" ON public.entities;
DROP POLICY IF EXISTS "Authenticated users can update entities" ON public.entities;
DROP POLICY IF EXISTS "Authenticated users can delete entities" ON public.entities;
DROP POLICY IF EXISTS "Authenticated users can insert audit history" ON public.audit_history;
REVOKE INSERT, UPDATE, DELETE ON public.entities FROM authenticated;
REVOKE INSERT ON public.audit_history FROM authenticated;
