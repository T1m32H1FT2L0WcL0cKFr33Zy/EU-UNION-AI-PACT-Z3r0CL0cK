
-- Subsidiaries
CREATE TABLE public.subsidiaries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_id UUID NOT NULL REFERENCES public.entities(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  country TEXT,
  role TEXT,
  lei TEXT,
  website TEXT,
  source_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.subsidiaries TO anon, authenticated;
GRANT ALL ON public.subsidiaries TO service_role;
ALTER TABLE public.subsidiaries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read subsidiaries" ON public.subsidiaries FOR SELECT USING (true);
CREATE INDEX ON public.subsidiaries (entity_id);

-- Licenses
CREATE TABLE public.licenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_id UUID NOT NULL REFERENCES public.entities(id) ON DELETE CASCADE,
  license_type TEXT NOT NULL,
  license_number TEXT,
  issuing_authority TEXT NOT NULL,
  jurisdiction TEXT,
  issued_at DATE,
  expires_at DATE,
  status TEXT NOT NULL DEFAULT 'active',
  source_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.licenses TO anon, authenticated;
GRANT ALL ON public.licenses TO service_role;
ALTER TABLE public.licenses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read licenses" ON public.licenses FOR SELECT USING (true);
CREATE INDEX ON public.licenses (entity_id);
CREATE INDEX ON public.licenses (expires_at);

-- ISO certificates
CREATE TABLE public.iso_certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_id UUID NOT NULL REFERENCES public.entities(id) ON DELETE CASCADE,
  standard TEXT NOT NULL,
  certificate_id TEXT,
  issuer TEXT,
  scope TEXT,
  issued_at DATE,
  expires_at DATE,
  source_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.iso_certificates TO anon, authenticated;
GRANT ALL ON public.iso_certificates TO service_role;
ALTER TABLE public.iso_certificates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read iso_certificates" ON public.iso_certificates FOR SELECT USING (true);
CREATE INDEX ON public.iso_certificates (entity_id);

-- ESMA sync log
CREATE TABLE public.esma_sync_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'running',
  total_records INTEGER,
  inserted_count INTEGER,
  updated_count INTEGER,
  error TEXT,
  source_url TEXT
);
GRANT SELECT ON public.esma_sync_log TO anon, authenticated;
GRANT ALL ON public.esma_sync_log TO service_role;
ALTER TABLE public.esma_sync_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read esma_sync_log" ON public.esma_sync_log FOR SELECT USING (true);

-- Updated-at trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TRIGGER trg_subs_updated BEFORE UPDATE ON public.subsidiaries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_lic_updated BEFORE UPDATE ON public.licenses
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_iso_updated BEFORE UPDATE ON public.iso_certificates
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Add columns to entities for ESMA-specific tracking
ALTER TABLE public.entities
  ADD COLUMN IF NOT EXISTS source_register TEXT,
  ADD COLUMN IF NOT EXISTS external_id TEXT,
  ADD COLUMN IF NOT EXISTS last_synced_at TIMESTAMPTZ;

CREATE UNIQUE INDEX IF NOT EXISTS entities_source_external_unique
  ON public.entities (source_register, external_id)
  WHERE source_register IS NOT NULL AND external_id IS NOT NULL;
