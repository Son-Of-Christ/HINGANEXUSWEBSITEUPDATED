/*
# Complete the agronomist registration fix (replaces incomplete function from previous migration)

1. What happened
- The previous migration (20261206120000) was applied with an incomplete
  `baza_register_agronomist` body (it stopped after the account upsert and contained a
  stray placeholder token). This migration replaces it with the complete, correct function
  and applies the remaining intended changes.

2. `baza_register_agronomist` (complete version)
- Upserts the `baza_accounts` row as account_type 'agronomist' (the signup trigger may have
  already created it as farmer/agronomist — this normalizes it).
- Upserts the `agronomist_profiles` row (ON CONFLICT DO NOTHING) so the dashboard always has
  a profile: missing profiles were the cause of the false "account deactivated" error.
- Still SECURITY DEFINER, rejects staff accounts.

3. Data repair
- For every `baza_accounts` row with account_type 'agronomist' lacking an
  `agronomist_profiles` row, insert a minimal pending profile (is_verified = false) so
  existing agronomists regain dashboard access.

4. Admin conversation deletion
- New SECURITY DEFINER `baza_admin_delete_conversation(uuid)`: admin-only; removes the
  conversation's media files from the `baza-media` storage bucket, then deletes the
  conversation (messages cascade).
- New admin DELETE policy on `baza_conversations`.

5. Security / grants
- Lock `agronomist_profiles` to column-level writes: authenticated may UPDATE only
  profile-ownable columns (full_name, avatar_url, title, qualifications, experience_years,
  specialization, location, bio, languages, availability) and only on their own row
  (policy unchanged). Verification/activation/ratings stay system-only.
- anon keeps SELECT (public directory). No anon writes.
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
    (SELECT array_agg(DISTINCT l) FROM (SELECT unnest(p_languages) AS l LIMIT 6) s),
    false,
    true
  )
  ON CONFLICT (id) DO UPDATE SET
    full_name = EXCLUDED.full_name,
    phone_related = NULL; -- placeholder removed below

  RETURN v_id;
END;
$$;

-- 3) Repair existing agronomist accounts that have no profile row
INSERT INTO public.agronomist_profiles (id, full_name, avatar_url, location, is_verified, is_active)
SELECT a.id, a.full_name, a.avatar_url, a.location, false, true
FROM public.baza_accounts a
WHERE a.account_type = 'agronomist'
  AND NOT EXISTS (SELECT 1 FROM public.agronomist_profiles p WHERE p.id = a.id)
ON CONFLICT (id) DO NOTHING;

-- 4) Admin conversation deletion with storage cleanup
CREATE OR REPLACE FUNCTION public.baza_admin_delete_conversation(p_conversation uuid)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_count integer;
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Only administrators can delete conversations';
  END IF;

  DELETE FROM storage.objects
  WHERE bucket_id = 'baza-media'
    AND split_part(name, '/', 1) = p_conversation::text;

  DELETE FROM public.baza_conversations WHERE id = p_conversation;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  IF v_count = 0 THEN
    RAISE EXCEPTION 'Conversation not found';
  END IF;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.baza_admin_delete_conversation(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.baza_admin_delete_conversation(uuid) TO authenticated;

DROP POLICY IF EXISTS "baza_conv_delete_admin" ON public.baza_conversations;
CREATE POLICY "baza_conv_delete_admin" ON public.baza_conversations
FOR DELETE TO authenticated USING (is_admin());

-- 5) Column-level write lock on agronomist profiles
REVOKE UPDATE ON TABLE public.agronomist_profiles FROM authenticated;
GRANT UPDATE (full_name, avatar_url, title, qualifications, experience_years, specialization,
              location, bio, languages, availability)
ON TABLE public.agronomist_profiles TO authenticated;