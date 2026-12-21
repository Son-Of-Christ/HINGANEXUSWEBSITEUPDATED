/*
# Admin user-management edge function support

1. Purpose
- Gives the `manage-admin-users` edge function everything it needs to create
  and remove dashboard accounts with the service role.

2. Security Changes
- Adds a DELETE policy on profiles for admins only (the edge function runs as
  service_role which bypasses RLS; this policy covers direct admin use).
- Revokes/keeps grants tidy: service_role keeps full access via BYPASSRLS and
  explicit grants.
- Adds `last_login_at timestamptz` to profiles, updated by a trigger on
  auth sessions so the dashboard can show when a user last signed in.

3. Notes
- auth.users management (creating/deleting auth accounts) is only possible
  with the service role key inside the edge function — never from the browser.
*/

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS last_login_at timestamptz;

CREATE OR REPLACE FUNCTION public.handle_user_login()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.profiles SET last_login_at = now() WHERE id = NEW.id;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_user_login ON auth.users;
DROP TRIGGER IF EXISTS trg_user_login ON public.profiles;

-- auth.users trigger (fires on every sign-in token refresh/login event)
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_auth_user_login' AND tgrelid = 'auth.users'::regclass) THEN
    CREATE TRIGGER trg_auth_user_login
    AFTER UPDATE ON auth.users
    FOR EACH ROW
    WHEN (NEW.last_sign_in_at IS DISTINCT FROM OLD.last_sign_in_at)
    EXECUTE FUNCTION public.handle_user_login();
  END IF;
END $$;

DROP POLICY IF EXISTS "profiles_admin_delete" ON public.profiles;
CREATE POLICY "profiles_admin_delete" ON public.profiles
FOR DELETE TO authenticated USING (is_admin());

GRANT SELECT ON public.profiles TO service_role;
