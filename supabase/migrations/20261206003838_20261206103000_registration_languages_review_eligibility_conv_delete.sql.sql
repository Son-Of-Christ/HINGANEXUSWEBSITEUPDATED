/*
# Fix self-registration languages crash; broaden rating eligibility; storage-safe conversation delete

1. Self-registration fix (the "account deactivated" follow-up)
- Root cause of the latest 23502 error: `baza_register_agronomist` built the `languages`
  array with `array_agg`, which returns NULL when the input list is empty (the signup form
  sends no languages), violating the column's NOT NULL constraint. The function now falls
  back to an empty array `'{}'`.

2. Rating eligibility broadened
- `baza_can_review` previously required the agronomist to have replied. Farmers who sent at
  least one message in a conversation can now rate the agronomist, matching the request
  ("after sending one message and not rating, remind me at logout").
- `baza_reviews_insert` policy (created in the core migration) calls this function, so the
  policy picks up the new rule automatically — no policy change needed.

3. Conversation deletion without touching storage tables directly
- Supabase blocks `DELETE FROM storage.objects` in SQL ("Direct deletion from storage tables
  is not allowed"). `baza_admin_delete_conversation` now only deletes the conversation row
  (messages cascade via FK). Media cleanup moves to the admin frontend, which calls the
  Storage API (list + remove under the conversation's folder) — allowed through storage RLS
  for admins — before calling this function.
- Order of operations for the caller: 1) storage remove, 2) this RPC. If storage removal
  fails the conversation remains and the error is surfaced; nothing is half-deleted in the
  database.
*/

CREATE OR REPLACE FUNCTION public.baza_register_agronomist(
  p_full_name text,
  p_phone text DEFAULT NULL,
  p_location text DEFAULT NULL,
  p_title text DEFAULT NULL,
  p_qualifications text DEFAULT NULL,
  p_experience_years integer DEFAULT 0,
  p_specialization text DEFAULT 'General Agronomy',
  p_bio text DEFAULT NULL,
  p_languages text[] DEFAULT '{}',
  p_preferred_language text DEFAULT 'en'
) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_id uuid := auth.uid();
  v_email text;
BEGIN
  IF v_id IS NULL THEN
    RAISE EXCEPTION 'You must be signed in to register as an agronomist';
  END IF;

  SELECT email INTO v_email FROM auth.users WHERE id = v_id;
  IF v_email IS NULL THEN
    RAISE EXCEPTION 'Account not found';
  END IF;

  IF EXISTS (SELECT 1 FROM public.profiles WHERE id = v_id) THEN
    RAISE EXCEPTION 'Staff accounts cannot register as agronomists';
  END IF;

  INSERT INTO public.baza_accounts (id, account_type, email, full_name, phone, location, preferred_language)
  VALUES (
    v_id, 'agronomist', v_email,
    left(btrim(p_full_name), 120),
    left(NULLIF(btrim(p_phone), ''), 40),
    left(NULLIF(btrim(p_location), ''), 120),
    CASE WHEN p_preferred_language IN ('en','rw','fr','sw') THEN p_preferred_language ELSE 'en' END
  )
  ON CONFLICT (id) DO UPDATE SET
    account_type = 'agronomist',
    full_name = EXCLUDED.full_name,
    phone = COALESCE(EXCLUDED.phone, baza_accounts.phone),
    location = COALESCE(EXCLUDED.location, baza_accounts.location),
    preferred_language = EXCLUDED.preferred_language;

  INSERT INTO public.agronomist_profiles (
    id, full_name, title, qualifications, experience_years, specialization, location, bio,
    languages, is_verified, is_active
  ) VALUES (
    v_id, left(btrim(p_full_name), 120),
    left(NULLIF(btrim(p_title), ''), 120),
    left(NULLIF(btrim(p_qualifications), ''), 1000),
    GREATEST(0, LEAST(60, COALESCE(p_experience_years, 0))),
    COALESCE(left(btrim(p_specialization), 120), 'General Agronomy'),
    left(NULLIF(btrim(p_location), ''), 120),
    left(NULLIF(btrim(p_bio), ''), 2000),
    COALESCE((SELECT array_agg(DISTINCT l) FROM (SELECT unnest(p_languages) AS l LIMIT 6) s), '{}'),
    false,
    true
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN v_id;
END;
$$;

-- Rate any agronomist the farmer has chatted with (even before a reply)
CREATE OR REPLACE FUNCTION public.baza_can_review(p_agronomist uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
SELECT EXISTS (
  SELECT 1 FROM baza_conversations c
  WHERE c.farmer_id = auth.uid() AND c.agronomist_id = p_agronomist
);
$$;

-- Conversation delete: database rows only (media removed via Storage API by the caller)
CREATE OR REPLACE FUNCTION public.baza_admin_delete_conversation(p_conversation uuid)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_count integer;
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Only administrators can delete conversations';
  END IF;

  DELETE FROM public.baza_conversations WHERE id = p_conversation;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  IF v_count = 0 THEN
    RAISE EXCEPTION 'Conversation not found';
  END IF;
END;
$$;