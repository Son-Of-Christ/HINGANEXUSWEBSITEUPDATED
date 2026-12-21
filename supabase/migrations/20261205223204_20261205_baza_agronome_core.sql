/*
# BazaAgronome (Ask an Agronomist) - core schema

1. Purpose
- Adds the BazaAgronome consultation service: farmer/user accounts, agronomist profiles,
  private conversations (text, photo, voice), ratings/reviews and platform settings.
- Separates public BazaAgronome accounts from admin dashboard staff accounts.

2. New tables
- `baza_accounts`: one row per BazaAgronome user (farmer or agronomist): name, email, phone,
  location, avatar, preferred language (en/rw/fr/sw), active flag, last seen.
- `agronomist_profiles`: public directory data for agronomists: qualifications, experience,
  specialization, location, bio, availability, verified/active flags, rating stats and rank score.
- `baza_conversations`: one conversation per farmer+agronomist pair with unread counters,
  last message preview and a flag telling whether the agronomist has replied.
- `baza_messages`: text / image / voice messages with timestamps and read receipts.
- `baza_reviews`: one 1-5 star review per farmer per agronomist (duplicates prevented).
- `baza_settings`: single-row settings (logo, floating widget on/off, email notifications, about text).

3. Modified
- `handle_new_user()`: staff (dashboard) profiles are now only created when the account was created
  by the server with app_metadata.account_type = 'staff' (or for the very first user). All other sign
  ups become BazaAgronome farmer accounts; agronomist accounts are only created by admins server-side.
  This closes a gap where anyone signing up could get an admin dashboard profile.

4. Security
- RLS on every table. Conversations, messages and private account details are visible only to
  the two participants and admins. Verified + active agronomists and reviews are public.
- Column-level grants stop users from changing verification, activation, ratings or counters.
- Read receipts, admin verification and stats go through SECURITY DEFINER functions with checks.
- Storage: private `baza-media` bucket (participants + admins only, 10 MB, images/audio only) and
  public `baza-avatars` bucket (users write only their own folder).
- Realtime enabled for messages and conversations (RLS applies).
- New messages queue an email notification (first unread message only, to avoid spam) in the
  recipient's preferred language with a link to their dashboard.
*/

CREATE TABLE IF NOT EXISTS public.baza_accounts (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  account_type text NOT NULL CHECK (account_type IN ('farmer','agronomist')),
  email text NOT NULL,
  full_name text NOT NULL CHECK (char_length(full_name) BETWEEN 1 AND 120),
  phone text CHECK (phone IS NULL OR char_length(phone) <= 40),
  location text CHECK (location IS NULL OR char_length(location) <= 120),
  avatar_url text,
  preferred_language text NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en','rw','fr','sw')),
  is_active boolean NOT NULL DEFAULT true,
  last_seen_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.agronomist_profiles (
  id uuid PRIMARY KEY REFERENCES public.baza_accounts(id) ON DELETE CASCADE,
  full_name text NOT NULL CHECK (char_length(full_name) BETWEEN 1 AND 120),
  avatar_url text,
  title text CHECK (title IS NULL OR char_length(title) <= 120),
  qualifications text CHECK (qualifications IS NULL OR char_length(qualifications) <= 1000),
  experience_years integer NOT NULL DEFAULT 0 CHECK (experience_years BETWEEN 0 AND 60),
  specialization text NOT NULL DEFAULT 'General Agronomy' CHECK (char_length(specialization) <= 120),
  location text CHECK (location IS NULL OR char_length(location) <= 120),
  bio text CHECK (bio IS NULL OR char_length(bio) <= 2000),
  languages text[] NOT NULL DEFAULT '{}',
  availability text NOT NULL DEFAULT 'available' CHECK (availability IN ('available','busy','offline')),
  is_verified boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  rating_avg numeric(3,2) NOT NULL DEFAULT 0,
  rating_count integer NOT NULL DEFAULT 0,
  rank_score numeric(6,3) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_agronomists_rank ON public.agronomist_profiles (rank_score DESC);

CREATE TABLE IF NOT EXISTS public.baza_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.baza_accounts(id) ON DELETE CASCADE,
  agronomist_id uuid NOT NULL REFERENCES public.agronomist_profiles(id) ON DELETE CASCADE,
  last_message_at timestamptz NOT NULL DEFAULT now(),
  last_message_preview text,
  last_sender_id uuid,
  farmer_unread integer NOT NULL DEFAULT 0,
  agronomist_unread integer NOT NULL DEFAULT 0,
  agronomist_replied boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (farmer_id, agronomist_id)
);
CREATE INDEX IF NOT EXISTS idx_baza_conv_farmer ON public.baza_conversations (farmer_id, last_message_at DESC);
CREATE INDEX IF NOT EXISTS idx_baza_conv_agro ON public.baza_conversations (agronomist_id, last_message_at DESC);

CREATE TABLE IF NOT EXISTS public.baza_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.baza_conversations(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.baza_accounts(id) ON DELETE CASCADE,
  kind text NOT NULL DEFAULT 'text' CHECK (kind IN ('text','image','voice')),
  body text CHECK (body IS NULL OR char_length(body) <= 4000),
  media_path text,
  media_duration integer CHECK (media_duration IS NULL OR media_duration BETWEEN 0 AND 900),
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT baza_messages_content_check CHECK (
    (kind = 'text' AND body IS NOT NULL AND char_length(btrim(body)) > 0)
    OR (kind <> 'text' AND media_path IS NOT NULL)
  )
);
CREATE INDEX IF NOT EXISTS idx_baza_msg_conv ON public.baza_messages (conversation_id, created_at);
CREATE INDEX IF NOT EXISTS idx_baza_msg_created ON public.baza_messages (created_at);

CREATE TABLE IF NOT EXISTS public.baza_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agronomist_id uuid NOT NULL REFERENCES public.agronomist_profiles(id) ON DELETE CASCADE,
  farmer_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.baza_accounts(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text CHECK (comment IS NULL OR char_length(comment) <= 1000),
  reviewer_name text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (agronomist_id, farmer_id)
);
CREATE INDEX IF NOT EXISTS idx_baza_reviews_agro ON public.baza_reviews (agronomist_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.baza_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  logo_url text,
  widget_enabled boolean NOT NULL DEFAULT true,
  email_notifications boolean NOT NULL DEFAULT true,
  about_text text,
  retention_months integer NOT NULL DEFAULT 6,
  updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.baza_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- Helper functions -----------------------------------------------------------

CREATE OR REPLACE FUNCTION public.baza_is_participant(p_conv uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER STABLE SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM baza_conversations c
    WHERE c.id = p_conv AND (c.farmer_id = auth.uid() OR c.agronomist_id = auth.uid()));
$$;

CREATE OR REPLACE FUNCTION public.baza_is_participant_path(p_name text)
RETURNS boolean LANGUAGE sql SECURITY DEFINER STABLE SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM baza_conversations c
    WHERE c.id::text = split_part(p_name, '/', 1)
      AND (c.farmer_id = auth.uid() OR c.agronomist_id = auth.uid()));
$$;

CREATE OR REPLACE FUNCTION public.baza_my_account_active()
RETURNS boolean LANGUAGE sql SECURITY DEFINER STABLE SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM baza_accounts WHERE id = auth.uid() AND is_active);
$$;

CREATE OR REPLACE FUNCTION public.baza_is_counterpart(p_account uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER STABLE SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM baza_conversations c
    WHERE (c.farmer_id = p_account AND c.agronomist_id = auth.uid())
       OR (c.agronomist_id = p_account AND c.farmer_id = auth.uid()));
$$;

CREATE OR REPLACE FUNCTION public.baza_can_review(p_agronomist uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER STABLE SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM baza_conversations c
    WHERE c.farmer_id = auth.uid() AND c.agronomist_id = p_agronomist AND c.agronomist_replied);
$$;

REVOKE EXECUTE ON FUNCTION public.baza_is_participant(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.baza_is_participant_path(text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.baza_my_account_active() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.baza_is_counterpart(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.baza_can_review(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.baza_is_participant(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.baza_is_participant_path(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.baza_my_account_active() TO authenticated;
GRANT EXECUTE ON FUNCTION public.baza_is_counterpart(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.baza_can_review(uuid) TO authenticated;

-- New user routing ------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_type text := NEW.raw_app_meta_data->>'account_type';
  v_lang text := NEW.raw_user_meta_data->>'preferred_language';
BEGIN
  IF v_type = 'staff' OR NOT EXISTS (SELECT 1 FROM public.profiles) THEN
    INSERT INTO public.profiles (id, email, full_name, role)
    VALUES (
      NEW.id, NEW.email,
      COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
      CASE WHEN NOT EXISTS (SELECT 1 FROM public.profiles) THEN 'admin' ELSE 'editor' END
    );
  ELSE
    INSERT INTO public.baza_accounts (id, account_type, email, full_name, phone, location, preferred_language)
    VALUES (
      NEW.id,
      CASE WHEN v_type = 'agronomist' THEN 'agronomist' ELSE 'farmer' END,
      NEW.email,
      left(COALESCE(NULLIF(btrim(NEW.raw_user_meta_data->>'full_name'), ''), split_part(NEW.email, '@', 1)), 120),
      left(NULLIF(btrim(NEW.raw_user_meta_data->>'phone'), ''), 40),
      left(NULLIF(btrim(NEW.raw_user_meta_data->>'location'), ''), 120),
      CASE WHEN v_lang IN ('en','rw','fr','sw') THEN v_lang ELSE 'en' END
    )
    ON CONFLICT (id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

-- Message side effects + email notifications ----------------------------------

CREATE OR REPLACE FUNCTION public.baza_html_escape(p text)
RETURNS text LANGUAGE sql IMMUTABLE AS $$
  SELECT replace(replace(replace(replace(COALESCE(p, ''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;'), '"', '&quot;');
$$;

CREATE OR REPLACE FUNCTION public.baza_after_message()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_conv baza_conversations%ROWTYPE;
  v_from_agro boolean;
  v_recipient uuid;
  v_prev_unread integer;
  v_preview text;
  v_to_email text;
  v_to_name text;
  v_lang text;
  v_sender_name text;
  v_site text;
  v_link text;
  v_subject text;
  v_intro text;
  v_cta text;
  v_notify boolean;
BEGIN
  SELECT * INTO v_conv FROM baza_conversations WHERE id = NEW.conversation_id;
  v_from_agro := NEW.sender_id = v_conv.agronomist_id;
  v_recipient := CASE WHEN v_from_agro THEN v_conv.farmer_id ELSE v_conv.agronomist_id END;
  v_prev_unread := CASE WHEN v_from_agro THEN v_conv.farmer_unread ELSE v_conv.agronomist_unread END;
  v_preview := CASE NEW.kind WHEN 'image' THEN '[Photo]' WHEN 'voice' THEN '[Voice note]' ELSE left(NEW.body, 140) END;

  UPDATE baza_conversations SET
    last_message_at = NEW.created_at,
    last_message_preview = v_preview,
    last_sender_id = NEW.sender_id,
    farmer_unread = CASE WHEN v_from_agro THEN farmer_unread + 1 ELSE farmer_unread END,
    agronomist_unread = CASE WHEN v_from_agro THEN agronomist_unread ELSE agronomist_unread + 1 END,
    agronomist_replied = agronomist_replied OR v_from_agro
  WHERE id = NEW.conversation_id;

  SELECT email_notifications INTO v_notify FROM baza_settings WHERE id = 1;
  IF COALESCE(v_notify, true) AND v_prev_unread = 0 THEN
    SELECT email, full_name, preferred_language INTO v_to_email, v_to_name, v_lang
      FROM baza_accounts WHERE id = v_recipient AND is_active;
    SELECT full_name INTO v_sender_name FROM baza_accounts WHERE id = NEW.sender_id;
    SELECT COALESCE(NULLIF(website_url, ''), 'https://hinganexus.com') INTO v_site FROM company_settings WHERE id = 1;
    v_link := COALESCE(v_site, 'https://hinganexus.com') || '/baza-agronome/dashboard?c=' || NEW.conversation_id::text;

    IF v_to_email IS NOT NULL THEN
      v_subject := CASE v_lang
        WHEN 'rw' THEN 'BazaAgronome: Ubutumwa bushya buvuye kwa ' || v_sender_name
        WHEN 'fr' THEN 'BazaAgronome : nouveau message de ' || v_sender_name
        WHEN 'sw' THEN 'BazaAgronome: Ujumbe mpya kutoka kwa ' || v_sender_name
        ELSE 'BazaAgronome: New message from ' || v_sender_name END;
      v_intro := CASE v_lang
        WHEN 'rw' THEN 'Wakiriye ubutumwa bushya kuri BazaAgronome buvuye kwa'
        WHEN 'fr' THEN 'Vous avez recu un nouveau message sur BazaAgronome de la part de'
        WHEN 'sw' THEN 'Umepokea ujumbe mpya kwenye BazaAgronome kutoka kwa'
        ELSE 'You have received a new message on BazaAgronome from' END;
      v_cta := CASE v_lang
        WHEN 'rw' THEN 'Fungura ikiganiro'
        WHEN 'fr' THEN 'Ouvrir la conversation'
        WHEN 'sw' THEN 'Fungua mazungumzo'
        ELSE 'Open conversation' END;

      INSERT INTO email_queue (email_type, subject, payload)
      VALUES (
        'baza_message',
        v_subject,
        jsonb_build_object(
          'to_email', v_to_email,
          'email_html',
            '<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#1D2923">'
            || '<h2 style="color:#176A50;margin-bottom:8px">BazaAgronome</h2>'
            || '<p>' || baza_html_escape(v_to_name) || ',</p>'
            || '<p>' || v_intro || ' <strong>' || baza_html_escape(v_sender_name) || '</strong>.</p>'
            || '<blockquote style="border-left:4px solid #2FBC8E;margin:16px 0;padding:8px 16px;background:#F7FAF8">'
            || baza_html_escape(v_preview) || '</blockquote>'
            || '<p><a href="' || v_link || '" style="display:inline-block;background:#2FBC8E;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none">'
            || v_cta || '</a></p>'
            || '<p style="font-size:12px;color:#6b7280">Hinga Nexus - BazaAgronome</p></div>'
        )
      );
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.baza_after_message() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_baza_after_message ON public.baza_messages;
CREATE TRIGGER trg_baza_after_message AFTER INSERT ON public.baza_messages
FOR EACH ROW EXECUTE FUNCTION public.baza_after_message();

-- Reviews: reviewer name snapshot + rating stats --------------------------------

CREATE OR REPLACE FUNCTION public.baza_before_review()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_name text;
BEGIN
  SELECT full_name INTO v_name FROM baza_accounts WHERE id = NEW.farmer_id;
  NEW.reviewer_name := split_part(btrim(COALESCE(v_name, 'Farmer')), ' ', 1)
    || CASE WHEN split_part(btrim(COALESCE(v_name, '')), ' ', 2) <> ''
         THEN ' ' || left(split_part(btrim(v_name), ' ', 2), 1) || '.' ELSE '' END;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.baza_before_review() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.baza_refresh_rating(p_agronomist uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_avg numeric; v_cnt integer;
BEGIN
  SELECT COALESCE(avg(rating), 0), count(*) INTO v_avg, v_cnt FROM baza_reviews WHERE agronomist_id = p_agronomist;
  -- Bayesian average: 3 virtual reviews at 3.5 stars so one 5-star review does not outrank many good ones
  UPDATE agronomist_profiles SET
    rating_avg = round(v_avg, 2),
    rating_count = v_cnt,
    rank_score = round((v_avg * v_cnt + 3.5 * 3) / (v_cnt + 3), 3)
  WHERE id = p_agronomist;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.baza_refresh_rating(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.baza_after_review()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    PERFORM baza_refresh_rating(OLD.agronomist_id);
    RETURN OLD;
  END IF;
  PERFORM baza_refresh_rating(NEW.agronomist_id);
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.baza_after_review() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_baza_before_review ON public.baza_reviews;
CREATE TRIGGER trg_baza_before_review BEFORE INSERT OR UPDATE ON public.baza_reviews
FOR EACH ROW EXECUTE FUNCTION public.baza_before_review();
DROP TRIGGER IF EXISTS trg_baza_after_review ON public.baza_reviews;
CREATE TRIGGER trg_baza_after_review AFTER INSERT OR UPDATE OR DELETE ON public.baza_reviews
FOR EACH ROW EXECUTE FUNCTION public.baza_after_review();

UPDATE public.agronomist_profiles SET rank_score = 3.5 WHERE rating_count = 0 AND rank_score = 0;
ALTER TABLE public.agronomist_profiles ALTER COLUMN rank_score SET DEFAULT 3.5;

-- RPCs ------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.baza_mark_read(p_conv uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_conv baza_conversations%ROWTYPE;
BEGIN
  SELECT * INTO v_conv FROM baza_conversations WHERE id = p_conv;
  IF v_conv.id IS NULL OR (v_conv.farmer_id <> auth.uid() AND v_conv.agronomist_id <> auth.uid()) THEN
    RAISE EXCEPTION 'Not allowed';
  END IF;
  UPDATE baza_messages SET read_at = now()
    WHERE conversation_id = p_conv AND sender_id <> auth.uid() AND read_at IS NULL;
  IF v_conv.farmer_id = auth.uid() THEN
    UPDATE baza_conversations SET farmer_unread = 0 WHERE id = p_conv;
  ELSE
    UPDATE baza_conversations SET agronomist_unread = 0 WHERE id = p_conv;
  END IF;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.baza_mark_read(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.baza_mark_read(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.baza_admin_set_agronomist(p_id uuid, p_verified boolean, p_active boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT is_admin() THEN RAISE EXCEPTION 'Only administrators can do this'; END IF;
  UPDATE agronomist_profiles SET is_verified = p_verified, is_active = p_active, updated_at = now() WHERE id = p_id;
  UPDATE baza_accounts SET is_active = p_active, updated_at = now() WHERE id = p_id;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.baza_admin_set_agronomist(uuid, boolean, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.baza_admin_set_agronomist(uuid, boolean, boolean) TO authenticated;

CREATE OR REPLACE FUNCTION public.baza_admin_set_account_active(p_id uuid, p_active boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT is_admin() THEN RAISE EXCEPTION 'Only administrators can do this'; END IF;
  UPDATE baza_accounts SET is_active = p_active, updated_at = now() WHERE id = p_id;
  UPDATE agronomist_profiles SET is_active = p_active, updated_at = now() WHERE id = p_id;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.baza_admin_set_account_active(uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.baza_admin_set_account_active(uuid, boolean) TO authenticated;

CREATE OR REPLACE FUNCTION public.baza_admin_stats()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER STABLE SET search_path = public AS $$
BEGIN
  IF NOT is_admin() THEN RAISE EXCEPTION 'Only administrators can do this'; END IF;
  RETURN jsonb_build_object(
    'users', (SELECT count(*) FROM baza_accounts WHERE account_type = 'farmer'),
    'agronomists', (SELECT count(*) FROM agronomist_profiles),
    'verified_agronomists', (SELECT count(*) FROM agronomist_profiles WHERE is_verified AND is_active),
    'consultations', (SELECT count(*) FROM baza_conversations),
    'messages', (SELECT count(*) FROM baza_messages),
    'reviews', (SELECT count(*) FROM baza_reviews),
    'avg_rating', (SELECT COALESCE(round(avg(rating), 2), 0) FROM baza_reviews)
  );
END;
$$;
REVOKE EXECUTE ON FUNCTION public.baza_admin_stats() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.baza_admin_stats() TO authenticated;

-- RLS + grants ------------------------------------------------------------------

ALTER TABLE public.baza_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agronomist_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.baza_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.baza_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.baza_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.baza_settings ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.baza_accounts TO authenticated;
GRANT UPDATE (full_name, phone, location, avatar_url, preferred_language, last_seen_at) ON public.baza_accounts TO authenticated;
GRANT ALL ON public.baza_accounts TO service_role;

GRANT SELECT ON public.agronomist_profiles TO anon, authenticated;
GRANT UPDATE (full_name, avatar_url, title, qualifications, experience_years, specialization, location, bio, languages, availability) ON public.agronomist_profiles TO authenticated;
GRANT ALL ON public.agronomist_profiles TO service_role;

GRANT SELECT ON public.baza_conversations TO authenticated;
GRANT INSERT (agronomist_id) ON public.baza_conversations TO authenticated;
GRANT ALL ON public.baza_conversations TO service_role;

GRANT SELECT ON public.baza_messages TO authenticated;
GRANT INSERT (conversation_id, kind, body, media_path, media_duration) ON public.baza_messages TO authenticated;
GRANT ALL ON public.baza_messages TO service_role;

GRANT SELECT ON public.baza_reviews TO anon, authenticated;
GRANT INSERT (agronomist_id, rating, comment) ON public.baza_reviews TO authenticated;
GRANT UPDATE (rating, comment) ON public.baza_reviews TO authenticated;
GRANT DELETE ON public.baza_reviews TO authenticated;
GRANT ALL ON public.baza_reviews TO service_role;

GRANT SELECT ON public.baza_settings TO anon, authenticated;
GRANT UPDATE (logo_url, widget_enabled, email_notifications, about_text, updated_at) ON public.baza_settings TO authenticated;
GRANT ALL ON public.baza_settings TO service_role;

-- baza_accounts (no client INSERT/DELETE: rows come from the signup trigger / admin server function)
DROP POLICY IF EXISTS "baza_accounts_select" ON public.baza_accounts;
CREATE POLICY "baza_accounts_select" ON public.baza_accounts FOR SELECT TO authenticated
USING (id = auth.uid() OR is_admin() OR baza_is_counterpart(id));
DROP POLICY IF EXISTS "baza_accounts_update_own" ON public.baza_accounts;
CREATE POLICY "baza_accounts_update_own" ON public.baza_accounts FOR UPDATE TO authenticated
USING (id = auth.uid()) WITH CHECK (id = auth.uid());

-- agronomist_profiles: public directory of verified + active agronomists
DROP POLICY IF EXISTS "agronomists_select" ON public.agronomist_profiles;
CREATE POLICY "agronomists_select" ON public.agronomist_profiles FOR SELECT TO anon, authenticated
USING ((is_verified AND is_active) OR id = auth.uid() OR is_admin() OR baza_is_counterpart(id));
DROP POLICY IF EXISTS "agronomists_update" ON public.agronomist_profiles;
CREATE POLICY "agronomists_update" ON public.agronomist_profiles FOR UPDATE TO authenticated
USING (id = auth.uid() OR is_admin()) WITH CHECK (id = auth.uid() OR is_admin());

-- conversations
DROP POLICY IF EXISTS "baza_conv_select" ON public.baza_conversations;
CREATE POLICY "baza_conv_select" ON public.baza_conversations FOR SELECT TO authenticated
USING (farmer_id = auth.uid() OR agronomist_id = auth.uid() OR is_admin());
DROP POLICY IF EXISTS "baza_conv_insert" ON public.baza_conversations;
CREATE POLICY "baza_conv_insert" ON public.baza_conversations FOR INSERT TO authenticated
WITH CHECK (
  farmer_id = auth.uid()
  AND EXISTS (SELECT 1 FROM baza_accounts a WHERE a.id = auth.uid() AND a.account_type = 'farmer' AND a.is_active)
  AND EXISTS (SELECT 1 FROM agronomist_profiles p WHERE p.id = agronomist_id AND p.is_verified AND p.is_active)
);

-- messages
DROP POLICY IF EXISTS "baza_msg_select" ON public.baza_messages;
CREATE POLICY "baza_msg_select" ON public.baza_messages FOR SELECT TO authenticated
USING (baza_is_participant(conversation_id) OR is_admin());
DROP POLICY IF EXISTS "baza_msg_insert" ON public.baza_messages;
CREATE POLICY "baza_msg_insert" ON public.baza_messages FOR INSERT TO authenticated
WITH CHECK (
  sender_id = auth.uid()
  AND baza_is_participant(conversation_id)
  AND baza_my_account_active()
  AND (media_path IS NULL OR media_path LIKE conversation_id::text || '/%')
);

-- reviews (intentionally public read so ratings show in the directory)
DROP POLICY IF EXISTS "baza_reviews_select" ON public.baza_reviews;
CREATE POLICY "baza_reviews_select" ON public.baza_reviews FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "baza_reviews_insert" ON public.baza_reviews;
CREATE POLICY "baza_reviews_insert" ON public.baza_reviews FOR INSERT TO authenticated
WITH CHECK (farmer_id = auth.uid() AND baza_can_review(agronomist_id));
DROP POLICY IF EXISTS "baza_reviews_update" ON public.baza_reviews;
CREATE POLICY "baza_reviews_update" ON public.baza_reviews FOR UPDATE TO authenticated
USING (farmer_id = auth.uid()) WITH CHECK (farmer_id = auth.uid());
DROP POLICY IF EXISTS "baza_reviews_delete" ON public.baza_reviews;
CREATE POLICY "baza_reviews_delete" ON public.baza_reviews FOR DELETE TO authenticated USING (is_admin());

-- settings (public read, admin update)
DROP POLICY IF EXISTS "baza_settings_select" ON public.baza_settings;
CREATE POLICY "baza_settings_select" ON public.baza_settings FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "baza_settings_update" ON public.baza_settings;
CREATE POLICY "baza_settings_update" ON public.baza_settings FOR UPDATE TO authenticated
USING (is_admin()) WITH CHECK (is_admin());

-- Storage -----------------------------------------------------------------------

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('baza-media', 'baza-media', false, 10485760,
  ARRAY['image/jpeg','image/png','image/webp','image/gif','audio/webm','audio/ogg','audio/mp4','audio/mpeg','audio/wav','audio/aac','audio/x-m4a'])
ON CONFLICT (id) DO UPDATE SET public = false, file_size_limit = EXCLUDED.file_size_limit, allowed_mime_types = EXCLUDED.allowed_mime_types;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('baza-avatars', 'baza-avatars', true, 3145728, ARRAY['image/jpeg','image/png','image/webp','image/gif'])
ON CONFLICT (id) DO UPDATE SET public = true, file_size_limit = EXCLUDED.file_size_limit, allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "baza_media_select" ON storage.objects;
CREATE POLICY "baza_media_select" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'baza-media' AND (public.baza_is_participant_path(name) OR public.is_admin()));
DROP POLICY IF EXISTS "baza_media_insert" ON storage.objects;
CREATE POLICY "baza_media_insert" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'baza-media' AND public.baza_is_participant_path(name) AND public.baza_my_account_active());
DROP POLICY IF EXISTS "baza_media_delete" ON storage.objects;
CREATE POLICY "baza_media_delete" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'baza-media' AND public.is_admin());

DROP POLICY IF EXISTS "baza_avatars_select" ON storage.objects;
CREATE POLICY "baza_avatars_select" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'baza-avatars' AND (split_part(name, '/', 1) = auth.uid()::text OR public.is_admin()));
DROP POLICY IF EXISTS "baza_avatars_insert" ON storage.objects;
CREATE POLICY "baza_avatars_insert" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'baza-avatars' AND (split_part(name, '/', 1) = auth.uid()::text OR public.is_admin()));
DROP POLICY IF EXISTS "baza_avatars_update" ON storage.objects;
CREATE POLICY "baza_avatars_update" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'baza-avatars' AND (split_part(name, '/', 1) = auth.uid()::text OR public.is_admin()))
WITH CHECK (bucket_id = 'baza-avatars' AND (split_part(name, '/', 1) = auth.uid()::text OR public.is_admin()));
DROP POLICY IF EXISTS "baza_avatars_delete" ON storage.objects;
CREATE POLICY "baza_avatars_delete" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'baza-avatars' AND (split_part(name, '/', 1) = auth.uid()::text OR public.is_admin()));

-- Realtime ----------------------------------------------------------------------

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'baza_messages') THEN
      EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.baza_messages';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'baza_conversations') THEN
      EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.baza_conversations';
    END IF;
  END IF;
END $$;
