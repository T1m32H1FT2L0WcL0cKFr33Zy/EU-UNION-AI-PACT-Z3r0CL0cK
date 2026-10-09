
DROP POLICY IF EXISTS "Anyone can submit a sovereignty request" ON public.sovereignty_requests;

CREATE POLICY "Anyone can submit a valid sovereignty request"
  ON public.sovereignty_requests FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    nachweis_id ~ '^KOH-[0-9]{4}-[A-Z0-9]{4,8}$'
    AND jsonb_typeof(company) = 'object'
    AND length(coalesce(company->>'legalName', '')) BETWEEN 2 AND 200
  );
