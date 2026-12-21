/*
# Email-queue retention (3 months) + monthly cleanup schedule

1. Email queue purge
- New function `purge_old_emails()`: deletes `email_queue` rows older than 3 months
  (based on created_at). Runs as the table owner (SECURITY DEFINER), callable only by
  pg_cron / service role — revoked from PUBLIC, anon and authenticated.
- Rationale: notification emails are transient operational data; keeping them for 3 months
  is plenty for auditing and it bounds table growth ("to avoid database consumption").

2. Chat retention cadence
- The existing `baza-chat-retention` job (which deletes conversations, messages and their
  media from the `baza-media` bucket after 6 months) now runs ONCE A MONTH (1st day, 03:00
  UTC) instead of daily, per the request ("automatically like once every 1 month").
- The `baza-cleanup` edge function already removes media files through the Storage API
  before deleting the message rows, so bucket + database stay in sync.

3. Security
- No RLS changes. `purge_old_emails()` is a cron-only helper; direct calls by app roles are
  denied.
*/

CREATE OR REPLACE FUNCTION public.purge_old_emails()
RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_deleted integer;
BEGIN
  DELETE FROM public.email_queue
  WHERE created_at < now() - interval '3 months';
  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  RETURN v_deleted;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.purge_old_emails() FROM PUBLIC, anon, authenticated;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'purge-old-emails') THEN
      PERFORM cron.unschedule('purge-old-emails');
    END IF;
    PERFORM cron.schedule('purge-old-emails', '0 4 1 * *', 'SELECT public.purge_old_emails();');

    IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'baza-chat-retention') THEN
      PERFORM cron.unschedule('baza-chat-retention');
    END IF;
    PERFORM cron.schedule('baza-chat-retention', '0 3 1 * *', 'SELECT public.call_baza_cleanup();');
  END IF;
END $$;