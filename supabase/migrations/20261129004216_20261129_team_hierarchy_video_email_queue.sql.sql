/*
# Team hierarchy, testimonial video, and email queue infrastructure

1. Purpose
- Support a hierarchical team display (chairperson, CEO, operations coordinator, etc.)
  ordered by rank, with each member's email and telephone shown on the website.
- Allow testimonials to include a video (uploaded file or external YouTube link)
  alongside the photo and quote.
- Create a durable email queue so form responses (contact messages and partnership
  applications) are relayed to the company's Gmail (hinganexus@gmail.com) through a
  Google Apps Script relay, processed on a schedule by pg_cron.

2. New Tables
- `email_queue`: one row per notification that must be emailed.
  - `id` (uuid, primary key)
  - `email_type` (text: 'contact' | 'partnership')
  - `subject` (text): email subject line
  - `payload` (jsonb): all form fields for the email body
  - `status` (text: 'pending' | 'sent' | 'failed'), default 'pending'
  - `attempts` (integer): delivery attempts so far
  - `last_error` (text): last delivery error message
  - `created_at`, `sent_at` (timestamps)
- `app_config`: simple key/value store for site-wide integration settings.
  - `key` (text, primary key), `value` (text), `updated_at` (timestamp)

3. Modified Tables
- `team_members`: added `email` (text), `phone` (text), `tier` (integer, default 99,
  lower numbers appear higher in the hierarchy), all nullable/with defaults so no
  existing data is lost.
- `testimonials`: added `video_url` (text) and `video_description` (text), both
  nullable, for uploaded or linked video testimonials.

4. Security
- RLS enabled on `email_queue` and `app_config`.
- `email_queue`: anon/authenticated may INSERT (the public forms queue mail);
  only the service_role (edge function worker) reads and updates rows; admins may
  SELECT to inspect the queue.
- `app_config`: no public policies — readable only by admins and service_role.
- Grants match the policies; team/testimonial new columns inherit existing grants.
- Seeded config row `apps_script_email_url` (empty until the relay is configured).

5. Important Notes
- Fully idempotent: uses ADD COLUMN IF NOT EXISTS and DROP/CREATE policies.
- Contact form and partnership form insert into `email_queue` transactionally with
  their main record so no notification is ever lost.
- pg_cron scheduled job (separate migration) calls the email-dispatcher edge
  function every minute to drain this queue.
*/

-- ============ New columns ============
ALTER TABLE public.team_members ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE public.team_members ADD COLUMN IF NOT EXISTS phone text;
ALTER TABLE public.team_members ADD COLUMN IF NOT EXISTS tier integer NOT NULL DEFAULT 99;

ALTER TABLE public.testimonials ADD COLUMN IF NOT EXISTS video_url text;
ALTER TABLE public.testimonials ADD COLUMN IF NOT EXISTS video_description text;

-- ============ New tables ============
CREATE TABLE IF NOT EXISTS public.email_queue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email_type text NOT NULL,
  subject text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'pending',
  attempts integer NOT NULL DEFAULT 0,
  last_error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  sent_at timestamptz
);

CREATE TABLE IF NOT EXISTS public.app_config (
  key text PRIMARY KEY,
  value text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.app_config (key, value)
VALUES ('apps_script_email_url', '')
ON CONFLICT (key) DO NOTHING;

-- ============ RLS ============
ALTER TABLE public.email_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_config ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "email_queue_public_insert" ON public.email_queue;
CREATE POLICY "email_queue_public_insert" ON public.email_queue FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "email_queue_admin_read" ON public.email_queue;
CREATE POLICY "email_queue_admin_read" ON public.email_queue FOR SELECT
TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "app_config_admin_read" ON public.app_config;
CREATE POLICY "app_config_admin_read" ON public.app_config FOR SELECT
TO authenticated USING (public.is_admin());

-- ============ Grants ============
GRANT INSERT ON public.email_queue TO anon, authenticated;
GRANT SELECT ON public.email_queue TO authenticated;
GRANT SELECT, UPDATE ON public.email_queue TO service_role;
GRANT SELECT ON public.app_config TO service_role;

-- New team/testimonial columns are covered by existing table grants.