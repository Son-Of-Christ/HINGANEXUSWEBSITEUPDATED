/*
# Repair baza_admin_create_farmer (typo fixes)

1. Purpose
- The previous migration accidentally contained two typos that make the function fail when called:
  a nonexistent column alias (`p_preplied_language`) in the raw_user_meta_data JSON and a
  parameter name used where a column name belongs in the baza_accounts INSERT. This migration
  replaces the function with the corrected body.

2. Modified functions
- `baza_admin_create_farmer`: corrected JSON build (preferred_language) and corrected INSERT
  column list (full_name). Logic unchanged from the documented design: admin-only, creates the
  auth user with a confirmed email identity (password sign-in works), lets the
  handle_new_user trigger create the baza_accounts row, upserts as a safety net.

3. Security
- Unchanged: SECURITY DEFINER, admin-gated via the profiles check, EXECUTE revoked from
  PUBLIC/anon and granted to authenticated only.
*/

CREATE OR REPLACE FUNCTION public.baza_admin_create_farmer(
  p_email text,
  p_password text,
  p_full_name text,
  p_phone text DEFAULT NULL,
  p_location text DEFAULT NULL,
  p_preferred_language text DEFAULT 'en'
)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth, extensions AS $$
DECLARE
  v_admin boolean;
  v_id uuid;
  v_email text := lower(btrim(p_email));
  v_lang text := CASE WHEN p_preferred_language IN ('en','rw','fr','sw') THEN p_preferred_language ELSE 'en' END;
BEGIN
  SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin') INTO v_admin;
  IF NOT v_admin THEN
    RAISE EXCEPTION 'Only administrators can do this';
  END IF;
  IF COALESCE(btrim(p_full_name), '') = '' OR char_length(p_password) < 8 THEN
    RAISE EXCEPTION 'Name and a password of at least 8 characters are required';
  END IF;
  SELECT id INTO v_id FROM auth.users WHERE email = v_email;
  IF v_id IS NOT NULL THEN
    RAISE EXCEPTION 'An account with this email already exists';
  END IF;

  v_id := gen_random_uuid();
  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, created_at, updated_at,
    raw_app_meta_data, raw_user_meta_data
  ) VALUES (
    '00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated',
    v_email, extensions.crypt(p_password, extensions.gen_salt('bf')),
    now(), now(), now(),
    '{"provider":"email","providers":["email"]}',
    jsonb_build_object(
      'full_name', left(btrim(p_full_name), 120),
      'preferred_language', v_lang,
      'phone', left(NULLIF(btrim(p_phone), ''), 40),
      'location', left(NULLIF(btrim(p_location), ''), 120)
    )
  );

  INSERT INTO auth.identities (
    provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at
  ) VALUES (
    v_email, v_id,
    jsonb_build_object('sub', v_id::text, 'email', v_email, 'email_verified', true),
    'email', now(), now(), now()
  );

  -- The handle_new_user trigger fires on the auth.users insert above and creates the
  -- baza_accounts row; upsert as a safety net (same transaction, no conflict possible).
  INSERT INTO public.baza_accounts (id, account_type, email, full_name, phone, location, preferred_language)
  VALUES (
    v_id, 'farmer', v_email, left(btrim(p_full_name), 120),
    left(NULLIF(btrim(p_phone), ''), 40),
    left(NULLIF(btrim(p_location), ''), 120),
    v_lang
  ) ON CONFLICT (id) DO NOTHING;

  RETURN v_id;
END;
$$;
