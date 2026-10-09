
CREATE TABLE public.sovereignty_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nachweis_id text NOT NULL UNIQUE,
  company jsonb NOT NULL,
  mirror jsonb NOT NULL,
  coherence jsonb NOT NULL,
  science jsonb NOT NULL,
  eu_compliance jsonb NOT NULL,
  pipeline jsonb NOT NULL,
  jokling_reaction text,
  bell_acknowledged boolean NOT NULL DEFAULT false,
  divergence_status text NOT NULL,
  score integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT INSERT ON public.sovereignty_requests TO anon, authenticated;
GRANT SELECT ON public.sovereignty_requests TO authenticated;
GRANT ALL ON public.sovereignty_requests TO service_role;

ALTER TABLE public.sovereignty_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit a sovereignty request"
  ON public.sovereignty_requests FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);
