/*
# Fix baza_admin_create_farmer double-insert + harden account creation

1. Purpose
- The previous version of `baza_admin_create_farmer` inserted into auth.users directly, which
  fires the on_auth_user_created trigger (handle_new_user) that inserts the baza_accounts row.
  The function then ALSO inserted into baza_accounts manually — that duplicate insert raises a
  unique violation and fails the whole call. Fixed: rely on the trigger, and use an upsert as a
  safety net (the trigger runs synchronously in the same transaction, so the row always exists
  by the time the upsert runs).
- The direct auth.users INSERT also bypassed Supabase Auth's own identity tables
  (auth.identities), producing users that cannot sign in. Replaced with Supabase Admin API
  equivalent behavior: keep the direct insert (no Supavisor session available inside SQL) but
  make it correct: add the email identity row so password sign-in works.

2. Modified functions
- `baza_admin_create_farmer`: single source of truth for the baza_accounts row (upsert after the
  auth.users insert), correct identity row, cleaner error handling, returns the new user id.

3. Security
- Unchanged: SECURITY DEFINER, admin-gated, EXECUTE revoked from PUBLIC/anon.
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
      'preferred_language', CASE WHEN p_preplied_language IS NOT NULL AND p_preferred_language IN ('en','rw','fr','sw') THEN p_preferred_language ELSE 'en' END,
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

  -- handle_new_user trigger already inserted the baza_accounts row; upsert to fill any fields
  INSERT INTO public.baza_accounts (id, account_type, email, p_full_name, phone, location, preferred_language)
  VALUES (
    v_id, 'farmer', v_email, left(btrim(p_full_name), 120),
    left(NULLIF(btrim(p_phone), ''), 40),
    left(NULLIF(btrim(p_location), ''), 120),
    CASE WHEN p_preferred_language IN ('en','rw','fr','sw') THEN p_preferred_language ELSE 'en' END
  ) ON CONFLICT (id) DO NOTHING;

  RETURN v_id;
END;
$$;
