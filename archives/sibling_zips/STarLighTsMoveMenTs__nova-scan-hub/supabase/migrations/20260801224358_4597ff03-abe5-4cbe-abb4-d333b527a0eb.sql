CREATE TABLE public.source_themes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  description text,
  icon text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.source_themes TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.source_themes TO authenticated;
GRANT ALL ON public.source_themes TO service_role;
ALTER TABLE public.source_themes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read themes" ON public.source_themes FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "admin write themes" ON public.source_themes FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE TYPE public.portal_type AS ENUM ('ranking','benchmark','leaderboard','archive','devhub','directory');

ALTER TABLE public.sources
  ADD COLUMN theme_id uuid REFERENCES public.source_themes(id) ON DELETE SET NULL,
  ADD COLUMN portal_type public.portal_type NOT NULL DEFAULT 'ranking',
  ADD COLUMN news_url text;

CREATE TABLE public.news_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id uuid NOT NULL REFERENCES public.sources(id) ON DELETE CASCADE,
  title text NOT NULL,
  url text NOT NULL,
  summary text,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (source_id, url)
);
CREATE INDEX news_items_source_idx ON public.news_items (source_id, published_at DESC NULLS LAST);
GRANT SELECT ON public.news_items TO anon;
GRANT SELECT ON public.news_items TO authenticated;
GRANT ALL ON public.news_items TO service_role;
ALTER TABLE public.news_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read news" ON public.news_items FOR SELECT TO anon, authenticated USING (true);