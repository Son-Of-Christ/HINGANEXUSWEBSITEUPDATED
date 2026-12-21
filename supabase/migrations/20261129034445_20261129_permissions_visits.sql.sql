/*
# Admin permissions, dashboard user management, and website visit counter

1. Purpose
- Lets the admin create dashboard users (email + password) and control exactly
  what each one can do: view partnerships, reply to emails, add / edit / delete
  content. Adds a website visit counter that counts each new device once, with
  a reset option in the dashboard.

2. Modified Tables
- `profiles`: adds `permissions jsonb` (map of capability -> true) and relaxes
  the role check to ('admin','editor','viewer'). Admins can now read and update
  ALL profiles (needed for user management); regular users can still only read
  and edit their own (name, avatar, company - never their own permissions).
- `company_settings`: adds `visits_count bigint` (total counted devices) and
  `visits_reset_at timestamptz` (when the counter was last zeroed).

3. New Tables
- `device_visits`: one row per unique device (id uuid PK default
  gen_random_uuid(), device_id text UNIQUE NOT NULL, first_visit timestamptz
  default now()). The anon client sends a random id stored in the browser's
  localStorage; if the id already exists the insert is ignored, so a device
  is never counted twice.

4. Security
- RLS on `device_visits`: anyone can INSERT (the visit ping), only admins can
  SELECT or DELETE (reset = delete all rows). Grants match: INSERT to
  anon+authenticated, SELECT/DELETE to authenticated, service_role full.
- `has_permission(text)` SECURITY DEFINER helper: admins always true; other
  roles fall back to their permissions map.
- Public read of job/training visibility already exists, so the navbar can
  derive the Careers/Trainings links from the same public data.

5. Notes
- Existing admin profiles are granted every permission by default.
- Deleting a dashboard user requires the service role (edge function), so no
  DELETE grant is exposed to the browser.
*/

-- ===================== 1. profiles: permissions + admin management =====================
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS permissions jsonb NOT NULL DEFAULT '{
    "view_partnerships": true, "reply_email": true, "view_messages": true,
    "add_content": true, "edit_content": true, "delete_content": true
  }'::jsonb;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'profiles_role_check' AND conrelid = 'public.profiles'::regclass
  ) THEN
    ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
    ALTER TABLE public.profiles ADD CONSTRAINT profiles_role_check CHECK (role IN ('admin','editor','viewer'));
  END IF;
END $$;

-- Grant every permission to existing admins
UPDATE public.profiles SET permissions = jsonb_build_object(
  'view_partnerships', true, 'reply_email', true, 'view_messages', true,
  'add_content', true, 'edit_content', true, 'delete_content', true
) WHERE role = 'admin';

DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles
FOR SELECT TO authenticated
USING (is_admin() OR auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
FOR UPDATE TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid()));

DROP POLICY IF EXISTS "profiles_admin_update" ON public.profiles;
CREATE POLICY "profiles_admin_update" ON public.profiles
FOR UPDATE TO authenticated
USING (is_admin()) WITH CHECK (is_admin());

GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (full_name, avatar_url, company) ON public.profiles TO authenticated;
GRANT UPDATE (role, permissions, full_name, email) ON public.profiles TO authenticated;

-- ===================== 2. permission helper =====================
CREATE OR REPLACE FUNCTION public.has_permission(permission text)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT role = 'admin' OR (permissions->>permission) = 'true'
     FROM public.profiles WHERE id = auth.uid()),
    false
  );
$$;

REVOKE EXECUTE ON FUNCTION public.has_permission(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_permission(text) TO authenticated;

-- ===================== 3. visit counter =====================
ALTER TABLE public.company_settings
  ADD COLUMN IF NOT EXISTS visits_count bigint NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS visits_reset_at timestamptz;

CREATE TABLE IF NOT EXISTS public.device_visits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id text NOT NULL UNIQUE,
  first_visit timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.device_visits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "device_visits_public_insert" ON public.device_visits;
CREATE POLICY "device_visits_public_insert" ON public.device_visits
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "device_visits_admin_select" ON public.device_visits;
CREATE POLICY "device_visits_admin_select" ON public.device_visits
FOR SELECT TO authenticated USING (is_admin());

DROP POLICY IF EXISTS "device_visits_admin_delete" ON public.device_visits;
CREATE POLICY "device_visits_admin_delete" ON public.device_visits
FOR DELETE TO authenticated USING (is_admin());

GRANT INSERT ON public.device_visits TO anon, authenticated;
GRANT SELECT, DELETE ON public.device_visits TO authenticated;
GRANT SELECT, DELETE ON public.device_visits TO service_role;

GRANT UPDATE (visits_count, visits_reset_at) ON public.company_settings TO authenticated;
