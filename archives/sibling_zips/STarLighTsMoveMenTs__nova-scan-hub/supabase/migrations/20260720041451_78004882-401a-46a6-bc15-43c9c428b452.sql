
-- ============ ENUMS ============
CREATE TYPE public.app_role AS ENUM ('admin','user');
CREATE TYPE public.install_type AS ENUM ('docker','docker_compose','kubernetes','helm','git','npm','pip','shell');

-- ============ USER ROLES ============
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL DEFAULT 'user',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

-- ============ GROUPS ============
CREATE TABLE public.groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  description text,
  icon text,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.groups TO anon, authenticated;
GRANT ALL ON public.groups TO service_role;
ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read groups" ON public.groups FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "admin write groups" ON public.groups FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- ============ CATEGORIES ============
CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id uuid REFERENCES public.groups(id) ON DELETE SET NULL,
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  description text,
  icon text,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.categories TO anon, authenticated;
GRANT ALL ON public.categories TO service_role;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read categories" ON public.categories FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "admin write categories" ON public.categories FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- ============ SOURCES ============
CREATE TABLE public.sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  url text NOT NULL,
  description text,
  authority_score numeric(4,2) NOT NULL DEFAULT 5.0 CHECK (authority_score >= 0 AND authority_score <= 10),
  enabled boolean NOT NULL DEFAULT true,
  slot_no int UNIQUE,
  last_crawled_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.sources TO anon, authenticated;
GRANT ALL ON public.sources TO service_role;
ALTER TABLE public.sources ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read sources" ON public.sources FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "admin write sources" ON public.sources FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- ============ TOOLS ============
CREATE TABLE public.tools (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  tagline text,
  description text,
  homepage text,
  repo_url text,
  docker_image text,
  helm_chart text,
  license text,
  logo_url text,
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  group_id uuid REFERENCES public.groups(id) ON DELETE SET NULL,
  composite_score numeric(6,2) NOT NULL DEFAULT 0,
  global_rank int,
  is_open_source boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_tools_score ON public.tools(composite_score DESC);
CREATE INDEX idx_tools_category ON public.tools(category_id);
CREATE INDEX idx_tools_group ON public.tools(group_id);
GRANT SELECT ON public.tools TO anon, authenticated;
GRANT ALL ON public.tools TO service_role;
ALTER TABLE public.tools ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read tools" ON public.tools FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "admin write tools" ON public.tools FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- ============ RANKINGS ============
CREATE TABLE public.rankings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tool_id uuid NOT NULL REFERENCES public.tools(id) ON DELETE CASCADE,
  source_id uuid NOT NULL REFERENCES public.sources(id) ON DELETE CASCADE,
  rank_position int NOT NULL,
  ranked_on date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(tool_id, source_id, ranked_on)
);
CREATE INDEX idx_rankings_date ON public.rankings(ranked_on DESC);
GRANT SELECT ON public.rankings TO anon, authenticated;
GRANT ALL ON public.rankings TO service_role;
ALTER TABLE public.rankings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read rankings" ON public.rankings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "admin write rankings" ON public.rankings FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- ============ INSTALL RECIPES ============
CREATE TABLE public.install_recipes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tool_id uuid NOT NULL REFERENCES public.tools(id) ON DELETE CASCADE,
  install_type install_type NOT NULL,
  title text NOT NULL,
  command text,
  script text,
  file_extension text NOT NULL DEFAULT 'sh',
  notes text,
  validated boolean NOT NULL DEFAULT false,
  validation_message text,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_recipes_tool ON public.install_recipes(tool_id);
GRANT SELECT ON public.install_recipes TO anon, authenticated;
GRANT ALL ON public.install_recipes TO service_role;
ALTER TABLE public.install_recipes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read recipes" ON public.install_recipes FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "admin write recipes" ON public.install_recipes FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- ============ CRAWL RUNS ============
CREATE TABLE public.crawl_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  sources_total int NOT NULL DEFAULT 0,
  sources_ok int NOT NULL DEFAULT 0,
  sources_failed int NOT NULL DEFAULT 0,
  tools_discovered int NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'running',
  message text
);
CREATE INDEX idx_crawl_started ON public.crawl_runs(started_at DESC);
GRANT SELECT ON public.crawl_runs TO anon, authenticated;
GRANT ALL ON public.crawl_runs TO service_role;
ALTER TABLE public.crawl_runs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read crawls" ON public.crawl_runs FOR SELECT TO anon, authenticated USING (true);

-- ============ TIMESTAMP TRIGGER ============
CREATE OR REPLACE FUNCTION public.touch_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;
CREATE TRIGGER trg_tools_touch BEFORE UPDATE ON public.tools FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
