/*
# Final clean version of baza_register_agronomist

Replaces the function one more time: the previous version had an invalid column
(`phone_related`) in the profile upsert's ON CONFLICT clause. The profile upsert now
simply does nothing when a profile already exists (ON CONFLICT (id) DO NOTHING), so
self-registration never overwrites admin-approved profile data.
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
  ON CONFLICT (id) DO NOTHING;

  RETURN v_id;
END;
$$;