/*
# Scheduled email dispatcher via pg_cron

1. Purpose
- Drain the `email_queue` table automatically: every 30 seconds, pg_cron invokes the
  `email-dispatcher` edge function over HTTP (via pg_net), which forwards pending
  notifications to the Google Apps Script relay and marks them sent.

2. Extensions
- `pg_cron`: schedules the recurring job inside the database.
- `pg_net`: allows the database to make async HTTP requests.

3. New Functions
- `public.call_email_dispatcher()`: SECURITY DEFINER; reads the relay URL from
  `app_config`, then calls the edge function with pg_net. Executable only by the
  cron runner and admins; revoked from anon/authenticated/public.

4. Scheduled Jobs
- `send-pending-emails`: runs every 30 seconds: SELECT public.call_email_dispatcher();

5. Security
- The function takes no arguments and leaks nothing; it simply triggers the worker.
- EXECUTE revoked from PUBLIC, anon, and authenticated; granted to the cron runner.
*/

CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

CREATE OR REPLACE FUNCTION public.call_email_dispatcher()
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT net.http_post(
    url := (SELECT value FROM app_config WHERE key = 'apps_script_email_url'),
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

SELECT cron.unschedule('send-pending-emails')
WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'send-pending-emails');

SELECT cron.schedule(
  'send-pending-emails',
  '30 seconds',
  $$ SELECT public.call_email_dispatcher(); $$
);