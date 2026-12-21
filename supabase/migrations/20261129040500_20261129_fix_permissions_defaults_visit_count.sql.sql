/*
# Restrictive permission defaults + working visit counter

1. Purpose
- Fixes two issues:
  (a) Newly created dashboard users had EVERY permission ticked by default, so
      "restricted" users still had all rights. The default is now NO permissions
      until the admin explicitly ticks each one, both in the app form and in
      the database column default. The existing test user that was created with
      all permissions is reset to no permissions (the admin can re-grant).
  (b) The visit counter stored device rows but never incremented the public
      "Website Visits" number. A trigger now increments
      company_settings.visits_count exactly once per NEW device (the insert of
      a device that is already counted does nothing, thanks to the unique rule
      + ON CONFLICT DO NOTHING), so refreshing the page never double-counts.

2. Modified Objects
- `profiles.permissions` column default -> '{}' (empty map = no permissions).
- New trigger function `increment_visit_count()` + trigger on `device_visits`:
  AFTER INSERT, adds 1 to company_settings.visits_count (row id = 1).
- New SQL function `reset_visit_counter()`: deletes all device rows and zeroes
  the counter atomically, SECURITY DEFINER so the browser only needs EXECUTE.

3. Security
- reset_visit_counter(): EXECUTE revoked from PUBLIC/anon, granted to
  authenticated (used from the admin dashboard while signed in).
- No other policy changes; the permission RLS from the previous migration
  already enforces the (now actually restrictive) permission maps.
*/

-- (a) restrictive defaults
ALTER TABLE public.profiles
  ALTER COLUMN permissions SET DEFAULT '{}'::jsonb;

UPDATE public.profiles
SET permissions = '{}'::jsonb
WHERE role <> 'admin'
  AND permissions = '{"add_content":true,"reply_email":true,"edit_content":true,"view_messages":true,"delete_content":true,"view_partnerships":true}'::jsonb;

-- (b) working visit counter
CREATE OR REPLACE FUNCTION public.increment_visit_count()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.company_settings
  SET visits_count = visits_count + 1
  WHERE id = 1;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_increment_visit_count ON public.device_visits;
CREATE TRIGGER trg_increment_visit_count
AFTER INSERT ON public.device_visits
FOR EACH ROW EXECUTE FUNCTION public.increment_visit_count();

CREATE OR REPLACE FUNCTION public.reset_visit_counter()
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  DELETE FROM public.device_visits;
  UPDATE public.company_settings
  SET visits_count = 0, visits_reset_at = now()
  WHERE id = 1;
$$;

REVOKE EXECUTE ON FUNCTION public.reset_visit_counter() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reset_visit_counter() TO authenticated;
