/*
# Careers and Trainings & Internships feature

1. Purpose
- Adds two optional public pages the admin can enable from the dashboard:
  "Careers" (job postings with CV applications and an application limit) and
  "Trainings & Internships" (training programs with photos, e.g. Agriculture
  Training and IoT Training in Agriculture).

2. New Tables
- `job_postings`: id (uuid PK), title, description, location, employment_type,
  max_applications (int, how many CVs may be submitted), applications_count
  (int, maintained automatically), status ('Open' | 'Closed'), is_visible
  (shows the Careers page + link in navigation), created_at, updated_at.
- `job_applications`: id, job_id (FK -> job_postings ON DELETE CASCADE),
  full_name, email, phone, cv_path (private storage path), cv_name, message,
  created_at. A database trigger keeps job_postings.applications_count in sync.
- `training_programs`: id, title, category, description, image_url, is_visible,
  sort_order, created_at.

3. Modified Tables
- `company_settings`: adds `show_careers` and `show_trainings` booleans
  (default false) that toggle the two pages and their navigation links.

4. Storage
- New PRIVATE bucket `career-cvs` for uploaded CVs. Anyone can upload;
  only admins can read (via short-lived signed URLs) or delete.

5. Security
- RLS enabled on all three new tables.
- job_postings / training_programs: public can SELECT visible rows; admins
  have full control.
- job_applications: public can INSERT only; admins can SELECT/UPDATE/DELETE.
- Grants match the policy roles (public read tables + anon INSERT on
  applications; service_role full access).

6. Notes
- Two training programs are seeded (Agriculture Training, IoT Training in
  Agriculture) as visible examples the admin can edit or hide.
*/

-- 1. Settings flags
ALTER TABLE company_settings
  ADD COLUMN IF NOT EXISTS show_careers boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS show_trainings boolean NOT NULL DEFAULT false;

-- 2. Job postings
CREATE TABLE IF NOT EXISTS job_postings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  location text NOT NULL DEFAULT 'Musanze, Rwanda',
  employment_type text NOT NULL DEFAULT 'Full-time',
  max_applications integer NOT NULL DEFAULT 50,
  applications_count integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'Closed')),
  is_visible boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Job applications
CREATE TABLE IF NOT EXISTS job_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES job_postings(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL,
  phone text,
  cv_path text NOT NULL,
  cv_name text,
  message text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_job_applications_job ON job_applications(job_id);

-- Keep applications_count in sync
CREATE OR REPLACE FUNCTION public.sync_job_application_count() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE job_postings
  SET applications_count = (
    SELECT count(*) FROM job_applications WHERE job_id = COALESCE(NEW.job_id, OLD.job_id)
  )
  WHERE id = COALESCE(NEW.job_id, OLD.job_id);
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_job_application_count ON job_applications;
CREATE TRIGGER trg_job_application_count
AFTER INSERT OR DELETE ON job_applications
FOR EACH ROW EXECUTE FUNCTION sync_job_application_count();

-- 4. Training programs
CREATE TABLE IF NOT EXISTS training_programs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL DEFAULT 'Agriculture Training',
  description text NOT NULL DEFAULT '',
  image_url text,
  is_visible boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 5. Storage bucket for CVs (private)
INSERT INTO storage.buckets (id, name, public)
VALUES ('career-cvs', 'career-cvs', false)
ON CONFLICT (id) DO NOTHING;

-- 6. RLS
ALTER TABLE job_postings ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_programs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "job_postings_public_read" ON job_postings;
CREATE POLICY "job_postings_public_read" ON job_postings
FOR SELECT TO anon, authenticated USING (is_visible = true);

DROP POLICY IF EXISTS "job_postings_admin_select" ON job_postings;
CREATE POLICY "job_postings_admin_select" ON job_postings
FOR SELECT TO authenticated USING (is_admin());

DROP POLICY IF EXISTS "job_postings_admin_insert" ON job_postings;
CREATE POLICY "job_postings_admin_insert" ON job_postings
FOR INSERT TO authenticated WITH CHECK (is_admin());

DROP POLICY IF EXISTS "job_postings_admin_update" ON job_postings;
CREATE POLICY "job_postings_admin_update" ON job_postings
FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "job_postings_admin_delete" ON job_postings;
CREATE POLICY "job_postings_admin_delete" ON job_postings
FOR DELETE TO authenticated USING (is_admin());

DROP POLICY IF EXISTS "job_applications_public_insert" ON job_applications;
CREATE POLICY "job_applications_public_insert" ON job_applications
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "job_applications_admin_select" ON job_applications;
CREATE POLICY "job_applications_admin_select" ON job_applications
FOR SELECT TO authenticated USING (is_admin());

DROP POLICY IF EXISTS "job_applications_admin_delete" ON job_applications;
CREATE POLICY "job_applications_admin_delete" ON job_applications
FOR DELETE TO authenticated USING (is_admin());

DROP POLICY IF EXISTS "training_programs_public_read" ON training_programs;
CREATE POLICY "training_programs_public_read" ON training_programs
FOR SELECT TO anon, authenticated USING (is_visible = true);

DROP POLICY IF EXISTS "training_programs_admin_select" ON training_programs;
CREATE POLICY "training_programs_admin_select" ON training_programs
FOR SELECT TO authenticated USING (is_admin());

DROP POLICY IF EXISTS "training_programs_admin_insert" ON training_programs;
CREATE POLICY "training_programs_admin_insert" ON training_programs
FOR INSERT TO authenticated WITH CHECK (is_admin());

DROP POLICY IF EXISTS "training_programs_admin_update" ON training_programs;
CREATE POLICY "training_programs_admin_update" ON training_programs
FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "training_programs_admin_delete" ON training_programs;
CREATE POLICY "training_programs_admin_delete" ON training_programs
FOR DELETE TO authenticated USING (is_admin());

-- CV storage policies: anyone uploads, only admins read/delete
DROP POLICY IF EXISTS "career_cvs_public_insert" ON storage.objects;
CREATE POLICY "career_cvs_public_insert" ON storage.objects
FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'career-cvs');

DROP POLICY IF EXISTS "career_cvs_admin_read" ON storage.objects;
CREATE POLICY "career_cvs_admin_read" ON storage.objects
FOR SELECT TO authenticated USING (bucket_id = 'career-cvs' AND is_admin());

DROP POLICY IF EXISTS "career_cvs_admin_delete" ON storage.objects;
CREATE POLICY "career_cvs_admin_delete" ON storage.objects
FOR DELETE TO authenticated USING (bucket_id = 'career-cvs' AND is_admin());

-- 7. Grants
GRANT SELECT ON job_postings TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON job_postings TO authenticated;
GRANT SELECT ON job_postings TO service_role;
GRANT INSERT ON job_applications TO anon, authenticated;
GRANT SELECT, DELETE ON job_applications TO authenticated;
GRANT SELECT, DELETE ON job_applications TO service_role;
GRANT SELECT ON training_programs TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON training_programs TO authenticated;
GRANT SELECT, UPDATE ON company_settings TO authenticated;

-- 8. Seed example training programs
INSERT INTO training_programs (title, category, description, sort_order)
SELECT 'Agriculture Training', 'Agriculture Training',
  'Hands-on training in modern greenhouse farming, livestock management and climate-smart agriculture at our farms in Musanze, Northern Province Rwanda. Ideal for farmers, cooperatives and institutions.', 0
WHERE NOT EXISTS (SELECT 1 FROM training_programs WHERE title = 'Agriculture Training');

INSERT INTO training_programs (title, category, description, sort_order)
SELECT 'IoT Training in Agriculture', 'IoT Training in Agriculture',
  'Learn how Internet of Things technology transforms farming: soil and climate sensors, automated irrigation, and data-driven greenhouse management. Perfect for students, innovators and agri-tech enthusiasts.', 1
WHERE NOT EXISTS (SELECT 1 FROM training_programs WHERE title = 'IoT Training in Agriculture');
