
CREATE TABLE public.portal_config (
  id TEXT PRIMARY KEY DEFAULT 'main',
  top_text TEXT NOT NULL DEFAULT '',
  bottom_text TEXT NOT NULL DEFAULT '',
  signature_data TEXT NOT NULL DEFAULT '',
  show_signature BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.portal_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anyone_read" ON public.portal_config FOR SELECT USING (true);
CREATE POLICY "anyone_insert" ON public.portal_config FOR INSERT WITH CHECK (true);
CREATE POLICY "anyone_update" ON public.portal_config FOR UPDATE USING (true) WITH CHECK (true);

INSERT INTO public.portal_config (id) VALUES ('main') ON CONFLICT DO NOTHING;

ALTER PUBLICATION supabase_realtime ADD TABLE public.portal_config;
