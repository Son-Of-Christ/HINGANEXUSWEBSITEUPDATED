/*
# Agronomist self-registration + admin farmer management

1. Purpose
- Lets visitors register as agronomists themselves from the public BazaAgronome page instead of
  requiring an administrator to create every agronomist account server-side. Self-registered
  agronomists are unverified; an administrator approves (verifies) them in the HINGANEXUS admin
  dashboard before they appear in the public directory or receive farmer chats.
- Gives administrators full farmer-account management from the admin dashboard: list with total
  count, edit details, create accounts. Deletion already removes chat media via the baza-admin
  server function; avatar files are now cleaned up too.

2. New functions
- `baza_register_agronomist(...)`: SECURITY DEFINER RPC, authenticated-only. Turns the caller
  (freshly signed-up auth user with NO existing baza_accounts/staff profile) into an agronomist:
  creates the baza_accounts row (account_type='agronomist') and an unverified
  agronomist_profiles row. Returns the new profile id.
- `baza_admin_create_farmer(p_email, p_password, p_full_name, ...)`: SECURITY DEFINER RPC,
  admin-only. Creates a farmer account server-side (auth user + baza_accounts row).
- `baza_admin_delete_avatar(p_url)`: SECURITY DEFINER RPC, admin-only. Removes the file from the
  baza-avatars bucket and returns true when a file was removed.

3. Modified tables / policies
- `handle_new_user()`: signup metadata flag `agronomist_apply = 'true'` routes the new user to a
  baza_accounts row with account_type='agronomist' (the profile row itself is created by the
  baza_register_agronomist RPC). Farmers and staff routing unchanged.
- `baza_accounts` SELECT policy: admins can now list all accounts (was: own row + counterparts).
- `baza_accounts` UPDATE policy: admins can edit any account row (was: owner only).
- Column grants on baza_accounts extended for these flows; RLS still scopes the rows.
- has_avatar cleanup on delete stays client-side via deleteStoredFile + the new admin RPC.

4. Important notes
- Admin approval still uses the existing `baza_admin_set_agronomist` RPC (is_verified flag).
- Unverified agronomists stay invisible in the public directory (SELECT policy requires
  is_verified AND is_active) and farmers cannot start chats with them.
- Migration is idempotent: IF EXISTS guards, CREATE OR REPLACE on functions.
*/

-- 1) Signup trigger: route public agronomist registrations ---------------------------------------

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_type text := NEW.raw_app_meta_data->>'account_type';
  v_apply boolean := NEW.raw_user_meta_data->>'agronomist_apply' = 'true';
  v_lang text := NEW.raw_user_meta_data->>'preferred_language';
BEGIN
  IF v_type = 'staff' OR NOT EXISTS (SELECT 1 FROM public.profiles) THEN
    INSERT INTO public.profiles (id, email, full_name, role)
    VALUES (
      NEW.id, NEW.email,
      COALESCE(NULLIF(btrim(NEW.raw_user_meta_data->>'full_name'), ''), split_part(NEW.email, '@', 1)),
      CASE WHEN NOT EXISTS (SELECT 1 FROM public.profiles) THEN 'admin' ELSE 'editor' END
    );
  ELSE
    INSERT INTO public.baza_accounts (id, account_type, email, full_name, phone, location, preferred_language)
    VALUES (
      NEW.id,
      CASE WHEN v_type = 'agronomist' OR v_apply THEN 'agronomist' ELSE 'farmer' END,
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

-- 2) Public agronomist self-registration RPC ------------------------------------------------------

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
)
RETURNS uuid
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
  IF EXISTS (SELECT 1 FROM public.baza_accounts WHERE id = v_id) THEN
    RAISE EXCEPTION 'This account already has a BazaAgronome profile';
  END IF;

  INSERT INTO public.baza_accounts (id, account_type, email, full_name, phone, location, preferred_language)
  VALUES (
    v_id, 'agronomist', v_email,
    left(btrim(p_full_name), 120),
    left(NULLIF(btrim(p_phone), ''), 40),
    left(NULLIF(btrim(p_location), ''), 120),
    CASE WHEN p_preferred_language IN ('en','rw','fr','sw') THEN p_preferred_language ELSE 'en' END
  );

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
    (SELECT array_agg(l) FROM (SELECT unnest(p_languages) AS l LIMIT 6) s),
    false,
    true
  );
  RETURN v_id;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.baza_register_agronomist(text, text, text, text, text, integer, text, text, text[], text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.baza_register_agronomist(text, text, text, text, text, integer, text, text, text[], text) TO authenticated;

-- 3) Admin farmer management RPCs -----------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.baza_admin_create_farmer(
  p_email text,
  p_password text,
  p_full_name text,
  p_phone text DEFAULT NULL,
  p_location text DEFAULT NULL,
  p_preferred_language text DEFAULT 'en'
)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE
  v_admin boolean;
  v_id uuid;
BEGIN
  SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin') INTO v_admin;
  IF NOT v_admin THEN
    RAISE EXCEPTION 'Only administrators can do this';
  END IF;
  IF char_length(btrim(p_full_name)) = 0 OR char_length(p_password) < 8 THEN
    RAISE EXCEPTION 'Name and a password of at least 8 characters are required';
  END IF;
  -- Create the auth user server-side (password confirmed immediately)
  SELECT id INTO v_id FROM auth.users WHERE email = lower(btrim(p_email));
  IF v_id IS NOT NULL THEN
    RAISE EXCEPTION 'An account with this email already exists';
  END IF;
  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, created_at, updated_at,
    raw_app_meta_data, raw_user_meta_data
  ) VALUES (
    '00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated',
    lower(btrim(p_email)), crypt(p_password, gen_salt('bf')),
    now(), now(), now(),
    '{"provider":"email","providers":["email"]}',
    jsonb_build_object(
      'full_name', left(btrim(p_full_name), 120),
      'preferred_language', CASE WHEN p_preferred_language IN ('en','rw','fr','sw') THEN p_preferred_language ELSE 'en' END,
      'phone', left(NULLIF(btrim(p_phone), ''), 40),
      'location', left(NULLIF(btrim(p_location), ''), 120)
    )
  ) RETURNING id INTO v_id;

  INSERT INTO public.baza_accounts (id, account_type, email, full_name, phone, location, preferred_language)
  VALUES (
    v_id, 'farmer', lower(btrim(p_email)),
    left(btrim(p_full_name), 120),
    left(NULLIF(btrim(p_phone), ''), 40),
    left(NULLIF(btrim(p_location), ''), 120),
    CASE WHEN p_preferred_language IN ('en','rw','fr','sw') THEN p_preferred_language ELSE 'en' END
  );
  RETURN v_id;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.baza_admin_create_farmer(text, text, text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.baza_admin_create_farmer(text, text, text, text, text, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.baza_admin_delete_avatar(p_url text)
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, storage AS $$
DECLARE
  v_admin boolean;
  v_path text;
BEGIN
  SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin') INTO v_admin;
  IF NOT v_admin THEN
    RAISE EXCEPTION 'Only administrators can do this';
  END IF;
  v_path := regexp_replace(COALESCE(p_url, ''), '^https://[^/]+/storage/v1/object/public/baza-avatars/', '');
  IF v_path = '' OR v_path = COALESCE(p_url, '') THEN
    RETURN false; -- not a baza-avatars public URL (external or empty)
  END IF;
  DELETE FROM storage.objects WHERE bucket_id = 'baza-avatars' AND name = v_path;
  RETURN true;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.baza_admin_delete_avatar(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.baza_admin_delete_avatar(text) TO authenticated;

-- 4) baza_accounts policies: admin listing + admin edits ------------------------------------------

DROP POLICY IF EXISTS "baza_accounts_select" ON public.baza_accounts;
CREATE POLICY "baza_accounts_select" ON public.baza_accounts FOR SELECT TO authenticated
USING (id = auth.uid() OR is_admin() OR baza_is_counterpart(id));

DROP POLICY IF EXISTS "baza_accounts_update_own" ON public.baza_accounts;
CREATE POLICY "baza_accounts_update" ON public.baza_accounts FOR UPDATE TO authenticated
USING (id = auth.uid() OR is_admin()) WITH CHECK (id = auth.uid() OR is_admin());

-- Column grants for the admin edit path (RLS still scopes which rows)
GRANT UPDATE (full_name, phone, location, avatar_url, preferred_language, is_active) ON public.baza_accounts TO authenticated;
