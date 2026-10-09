-- Create enum for partnership request status
CREATE TYPE public.partnership_status AS ENUM ('pending', 'approved', 'rejected', 'under_review');

-- Create enum for tech stack categories
CREATE TYPE public.tech_category AS ENUM (
  'frontend',
  'backend',
  'database',
  'cloud',
  'devops',
  'ai_ml',
  'mobile',
  'other'
);

-- Create profiles table for user information
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  company_name TEXT,
  phone TEXT,
  avatar_url TEXT,
  bio TEXT,
  website TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Profiles are viewable by everyone"
  ON public.profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Create corporations table
CREATE TABLE public.corporations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  industry TEXT,
  website TEXT,
  logo_url TEXT,
  headquarters TEXT,
  size TEXT,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS on corporations
ALTER TABLE public.corporations ENABLE ROW LEVEL SECURITY;

-- Corporations policies
CREATE POLICY "Corporations are viewable by everyone"
  ON public.corporations FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can create corporations"
  ON public.corporations FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update their own corporations"
  ON public.corporations FOR UPDATE
  USING (auth.uid() = created_by);

-- Create tech stacks table
CREATE TABLE public.tech_stacks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category public.tech_category NOT NULL,
  description TEXT,
  icon_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS on tech stacks
ALTER TABLE public.tech_stacks ENABLE ROW LEVEL SECURITY;

-- Tech stacks policies (read-only for all, admin can manage)
CREATE POLICY "Tech stacks are viewable by everyone"
  ON public.tech_stacks FOR SELECT
  USING (true);

-- Create expertise table
CREATE TABLE public.expertise (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT,
  price_range TEXT,
  years_experience INTEGER,
  tech_stack_ids UUID[] DEFAULT '{}',
  portfolio_links TEXT[],
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS on expertise
ALTER TABLE public.expertise ENABLE ROW LEVEL SECURITY;

-- Expertise policies
CREATE POLICY "Expertise is viewable by everyone"
  ON public.expertise FOR SELECT
  USING (true);

CREATE POLICY "Users can create their own expertise"
  ON public.expertise FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own expertise"
  ON public.expertise FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own expertise"
  ON public.expertise FOR DELETE
  USING (auth.uid() = user_id);

-- Create partnership requests table
CREATE TABLE public.partnership_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  corporation_id UUID REFERENCES public.corporations(id) ON DELETE CASCADE,
  expertise_id UUID REFERENCES public.expertise(id) ON DELETE SET NULL,
  request_type TEXT NOT NULL,
  message TEXT NOT NULL,
  tech_requirements TEXT[],
  budget_range TEXT,
  timeline TEXT,
  status public.partnership_status NOT NULL DEFAULT 'pending',
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS on partnership requests
ALTER TABLE public.partnership_requests ENABLE ROW LEVEL SECURITY;

-- Partnership requests policies
CREATE POLICY "Users can view their own partnership requests"
  ON public.partnership_requests FOR SELECT
  USING (auth.uid() = requester_id);

CREATE POLICY "Users can create partnership requests"
  ON public.partnership_requests FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = requester_id);

CREATE POLICY "Users can update their own partnership requests"
  ON public.partnership_requests FOR UPDATE
  USING (auth.uid() = requester_id);

-- Create guest book table
CREATE TABLE public.guest_book (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  company TEXT,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS on guest book
ALTER TABLE public.guest_book ENABLE ROW LEVEL SECURITY;

-- Guest book policies (public can insert, everyone can view)
CREATE POLICY "Guest book is viewable by everyone"
  ON public.guest_book FOR SELECT
  USING (true);

CREATE POLICY "Anyone can sign the guest book"
  ON public.guest_book FOR INSERT
  WITH CHECK (true);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create triggers for updated_at
CREATE TRIGGER set_updated_at_profiles
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at_corporations
  BEFORE UPDATE ON public.corporations
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at_expertise
  BEFORE UPDATE ON public.expertise
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at_partnership_requests
  BEFORE UPDATE ON public.partnership_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Insert some default tech stacks
INSERT INTO public.tech_stacks (name, category, description) VALUES
  ('React', 'frontend', 'JavaScript library for building user interfaces'),
  ('Vue.js', 'frontend', 'Progressive JavaScript framework'),
  ('Angular', 'frontend', 'Platform for building web applications'),
  ('Node.js', 'backend', 'JavaScript runtime for server-side applications'),
  ('Python', 'backend', 'High-level programming language'),
  ('.NET', 'backend', 'Microsoft framework for building applications'),
  ('PostgreSQL', 'database', 'Open-source relational database'),
  ('MongoDB', 'database', 'NoSQL document database'),
  ('MySQL', 'database', 'Popular open-source relational database'),
  ('AWS', 'cloud', 'Amazon Web Services cloud platform'),
  ('Azure', 'cloud', 'Microsoft cloud computing platform'),
  ('Google Cloud', 'cloud', 'Google cloud computing services'),
  ('Docker', 'devops', 'Container platform'),
  ('Kubernetes', 'devops', 'Container orchestration'),
  ('TensorFlow', 'ai_ml', 'Machine learning framework'),
  ('PyTorch', 'ai_ml', 'Deep learning framework'),
  ('React Native', 'mobile', 'Cross-platform mobile development'),
  ('Flutter', 'mobile', 'UI toolkit for mobile apps');