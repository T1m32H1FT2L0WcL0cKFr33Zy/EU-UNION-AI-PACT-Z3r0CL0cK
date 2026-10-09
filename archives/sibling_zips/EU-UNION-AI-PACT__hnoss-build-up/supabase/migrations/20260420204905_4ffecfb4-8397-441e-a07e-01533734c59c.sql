-- Add geo + capacity fields to nodes
ALTER TABLE public.nodes
  ADD COLUMN IF NOT EXISTS latitude numeric,
  ADD COLUMN IF NOT EXISTS longitude numeric,
  ADD COLUMN IF NOT EXISTS cpu_cores integer,
  ADD COLUMN IF NOT EXISTS gpu_count integer,
  ADD COLUMN IF NOT EXISTS mem_gb numeric,
  ADD COLUMN IF NOT EXISTS storage_gb numeric;

-- Wish archive (Aether Manifest)
CREATE TYPE public.wish_archetype AS ENUM (
  'sumerian','polynesian','yoruba','inca','shinto','nordic','egyptian','other'
);

CREATE TYPE public.wish_status AS ENUM (
  'manifesting','active','fulfilled','archived'
);

CREATE TABLE public.wish_archive (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  title text NOT NULL,
  content text NOT NULL,
  archetype public.wish_archetype NOT NULL DEFAULT 'other',
  status public.wish_status NOT NULL DEFAULT 'manifesting',
  intensity integer NOT NULL DEFAULT 1 CHECK (intensity BETWEEN 1 AND 7),
  created_at timestamptz NOT NULL DEFAULT now(),
  fulfilled_at timestamptz
);

ALTER TABLE public.wish_archive ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners manage wishes"
  ON public.wish_archive
  FOR ALL TO authenticated
  USING (owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))
  WITH CHECK (owner_id = auth.uid());

-- Peace / Angel-Protection events
CREATE TYPE public.peace_event_kind AS ENUM (
  'anomaly','protection','peace_pulse','threshold_breach','node_recovered'
);

CREATE TABLE public.peace_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  node_id uuid REFERENCES public.nodes(id) ON DELETE SET NULL,
  kind public.peace_event_kind NOT NULL,
  message text NOT NULL,
  severity public.log_severity NOT NULL DEFAULT 'info',
  payload jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.peace_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners view peace events"
  ON public.peace_events
  FOR SELECT TO authenticated
  USING (owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Owners insert peace events"
  ON public.peace_events
  FOR INSERT TO authenticated
  WITH CHECK (owner_id = auth.uid());

-- Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.wish_archive;
ALTER PUBLICATION supabase_realtime ADD TABLE public.peace_events;

CREATE INDEX idx_wish_archive_owner ON public.wish_archive(owner_id, created_at DESC);
CREATE INDEX idx_peace_events_owner ON public.peace_events(owner_id, created_at DESC);
CREATE INDEX idx_nodes_geo ON public.nodes(latitude, longitude) WHERE latitude IS NOT NULL;