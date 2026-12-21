/*
# HINGANEXUS tables, functions and indexes

1. New Tables
- profiles: admin/editor accounts linked to Supabase auth users (id = auth.users.id).
- services: website services.
- hero_slides: homepage hero slider slides.
- news: news articles with categories and publication dates.
- testimonials: testimonials with featured + published flags.
- team_members: about page team members.
- partnership_applications: PRIVATE partnership applications.
- contact_messages: PRIVATE contact form submissions.
- company_settings: single-row global company settings.
- website_statistics: editable impact statistics.
- admin_activity_logs: audit trail of admin actions.

2. Functions
- public.is_admin(): SECURITY DEFINER, STABLE; true when caller profile role = 'admin'.
- public.handle_new_user(): trigger creating a profile per new auth user; first user becomes admin.

3. Notes
- UUID primary keys, created_at/updated_at, indexes on slugs/flags/statuses/dates.
- Check constraints validate roles, statuses, contribution types and consent.
- RLS policies and grants follow in a second migration.
*/

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text,
  role text NOT NULL DEFAULT 'editor' CHECK (role IN ('admin','editor')),
  avatar_url text,
  company text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    CASE WHEN NOT EXISTS (SELECT 1 FROM public.profiles) THEN 'admin' ELSE 'editor' END
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE IF NOT EXISTS public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  summary text NOT NULL,
  description text NOT NULL,
  icon text NOT NULL DEFAULT 'sprout',
  image_url text,
  features text[] NOT NULL DEFAULT '{}',
  sort_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.hero_slides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  headline text NOT NULL,
  description text,
  image_url text,
  cta_primary_label text,
  cta_primary_url text,
  cta_secondary_label text,
  cta_secondary_url text,
  sort_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.news (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  excerpt text NOT NULL,
  content text NOT NULL,
  category text NOT NULL DEFAULT 'Company News',
  image_url text,
  is_published boolean NOT NULL DEFAULT false,
  published_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  organization text,
  position text,
  message text NOT NULL,
  image_url text,
  is_published boolean NOT NULL DEFAULT false,
  is_featured boolean NOT NULL DEFAULT false,
  published_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.team_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  position text NOT NULL,
  bio text,
  image_url text,
  sort_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.partnership_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_number text UNIQUE NOT NULL,
  full_name text NOT NULL,
  organization text,
  email text NOT NULL,
  phone text NOT NULL,
  country text NOT NULL,
  partnership_type text NOT NULL,
  contribution_type text NOT NULL CHECK (contribution_type IN (
    'Financial donation','Investment proposal','Grant funding',
    'Equipment donation','Technical support','Institutional partnership','Other'
  )),
  financial_contribution numeric(14,2),
  currency text NOT NULL DEFAULT 'USD',
  message text NOT NULL,
  document_path text,
  document_name text,
  status text NOT NULL DEFAULT 'New' CHECK (status IN ('New','Under Review','Approved','Rejected','Completed')),
  admin_notes text,
  consent boolean NOT NULL DEFAULT false CHECK (consent = true),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  subject text NOT NULL,
  message text NOT NULL,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.company_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  company_name text NOT NULL DEFAULT 'HINGANEXUS',
  tagline text,
  description text,
  logo_url text,
  vision text,
  mission text,
  core_values jsonb NOT NULL DEFAULT '[]'::jsonb,
  approach text,
  address text,
  phone text,
  email text,
  website_url text,
  social_links jsonb NOT NULL DEFAULT '{}'::jsonb,
  background text,
  commitment text,
  sustainability_goals text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.website_statistics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL,
  value integer NOT NULL DEFAULT 0,
  suffix text NOT NULL DEFAULT '+',
  icon text NOT NULL DEFAULT 'trending-up',
  sort_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.admin_activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  user_email text,
  action text NOT NULL,
  entity text NOT NULL,
  entity_id uuid,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_services_published ON public.services (is_published, sort_order);
CREATE INDEX IF NOT EXISTS idx_hero_slides_published ON public.hero_slides (is_published, sort_order);
CREATE INDEX IF NOT EXISTS idx_news_published ON public.news (is_published, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_news_category ON public.news (category);
CREATE INDEX IF NOT EXISTS idx_testimonials_published ON public.testimonials (is_published, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_team_published ON public.team_members (is_published, sort_order);
CREATE INDEX IF NOT EXISTS idx_partnership_status ON public.partnership_applications (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_partnership_email ON public.partnership_applications (email);
CREATE INDEX IF NOT EXISTS idx_contact_created ON public.contact_messages (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_logs_created ON public.admin_activity_logs (created_at DESC);
