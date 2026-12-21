/*
# Fix cron trigger to call the email-dispatcher edge function

1. Purpose
- Correction: the pg_cron job must invoke the `email-dispatcher` EDGE FUNCTION
  (which drains the queue and forwards to the Apps Script relay), not the relay
  URL itself.

2. Changes
- `public.call_email_dispatcher()` now posts to the URL stored in
  `app_config` key `email_dispatcher_url`.
- Seeds that key (empty by default; set to the deployed function URL at runtime).

3. Security
- Unchanged: SECURITY DEFINER, EXECUTE revoked from PUBLIC/anon/authenticated.
*/

CREATE OR REPLACE FUNCTION public.call_email_dispatcher()
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT net.http_post(
    url := (SELECT value FROM app_config WHERE key = 'email_dispatcher_url'),
    headers := jsonb_build_object('Content-Type', 'application/json'),
    body := jsonb_build_object('trigger', 'pg_cron'),
    timeout_milliseconds := 8000
  );
$$;

REVOKE EXECUTE ON FUNCTION public.call_email_dispatcher() FROM PUBLIC, anon, authenticated;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'cron') THEN
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.call_email_dispatcher() TO cron';
  END IF;
END $$;

INSERT INTO public.app_config (key, value)
VALUES ('email_dispatcher_url', '')
ON CONFLICT (key) DO NOTHING;