
CREATE TYPE public.entity_type AS ENUM ('central_bank', 'exchange', 'crypto_marketplace');
CREATE TYPE public.research_status AS ENUM ('seed', 'pending', 'researching', 'validated', 'failed');

CREATE TABLE public.entities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  country TEXT NOT NULL,
  country_code TEXT,
  type public.entity_type NOT NULL,
  website TEXT,
  dev_portal_url TEXT,
  partner_portal_url TEXT,
  regulator TEXT,
  license_types TEXT[] NOT NULL DEFAULT '{}',
  lei TEXT,
  lei_status TEXT,
  has_iso BOOLEAN NOT NULL DEFAULT false,
  iso_standards TEXT[] NOT NULL DEFAULT '{}',
  is_nis2_compliant BOOLEAN NOT NULL DEFAULT false,
  contact_email TEXT,
  c_level JSONB NOT NULL DEFAULT '[]'::jsonb,
  settlement_partners TEXT[] NOT NULL DEFAULT '{}',
  sources TEXT[] NOT NULL DEFAULT '{}',
  notes TEXT,
  status public.research_status NOT NULL DEFAULT 'seed',
  audit_score INTEGER NOT NULL DEFAULT 0,
  last_validated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (name, country)
);

CREATE INDEX entities_type_idx ON public.entities (type);
CREATE INDEX entities_country_idx ON public.entities (country);
CREATE INDEX entities_score_idx ON public.entities (audit_score DESC);

GRANT SELECT ON public.entities TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.entities TO authenticated;
GRANT ALL ON public.entities TO service_role;

ALTER TABLE public.entities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read entities"
  ON public.entities FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert entities"
  ON public.entities FOR INSERT TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update entities"
  ON public.entities FOR UPDATE TO authenticated
  USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated users can delete entities"
  ON public.entities FOR DELETE TO authenticated
  USING (true);

CREATE TABLE public.audit_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_id UUID NOT NULL REFERENCES public.entities(id) ON DELETE CASCADE,
  previous_score INTEGER,
  new_score INTEGER NOT NULL,
  changed_fields JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX audit_history_entity_id_idx ON public.audit_history (entity_id, created_at DESC);

GRANT SELECT ON public.audit_history TO anon;
GRANT SELECT, INSERT ON public.audit_history TO authenticated;
GRANT ALL ON public.audit_history TO service_role;

ALTER TABLE public.audit_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read audit history"
  ON public.audit_history FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert audit history"
  ON public.audit_history FOR INSERT TO authenticated WITH CHECK (true);

-- Score calculation: license 40 + ISO 30 + NIS-2 20 + LEI 10
CREATE OR REPLACE FUNCTION public.calculate_audit_score(
  _license_types TEXT[],
  _has_iso BOOLEAN,
  _is_nis2 BOOLEAN,
  _lei TEXT
) RETURNS INTEGER
LANGUAGE plpgsql IMMUTABLE SET search_path = public AS $$
BEGIN
  RETURN
    (CASE WHEN array_length(_license_types, 1) > 0 THEN 40 ELSE 0 END) +
    (CASE WHEN _has_iso THEN 30 ELSE 0 END) +
    (CASE WHEN _is_nis2 THEN 20 ELSE 0 END) +
    (CASE WHEN _lei IS NOT NULL AND length(_lei) = 20 THEN 10 ELSE 0 END);
END;
$$;

CREATE OR REPLACE FUNCTION public.entities_before_write()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.audit_score := public.calculate_audit_score(NEW.license_types, NEW.has_iso, NEW.is_nis2_compliant, NEW.lei);
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER entities_score_trigger
  BEFORE INSERT OR UPDATE ON public.entities
  FOR EACH ROW EXECUTE FUNCTION public.entities_before_write();

CREATE OR REPLACE FUNCTION public.entities_after_update()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF OLD.audit_score IS DISTINCT FROM NEW.audit_score THEN
    INSERT INTO public.audit_history (entity_id, previous_score, new_score)
    VALUES (NEW.id, OLD.audit_score, NEW.audit_score);
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER entities_audit_trigger
  AFTER UPDATE ON public.entities
  FOR EACH ROW EXECUTE FUNCTION public.entities_after_update();
