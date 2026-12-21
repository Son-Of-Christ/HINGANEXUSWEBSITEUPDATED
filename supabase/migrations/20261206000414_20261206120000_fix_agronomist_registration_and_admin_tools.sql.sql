/*
# Fix agronomist registration & dashboard access; admin conversation delete; initial rating

1. Bug fixed — "account deactivated" for agronomists
- Root cause: on sign-up the `handle_new_user` trigger already inserts the `baza_accounts` row
  (as account_type 'agronomist' when the "I am an agronomist" flag is set). The frontend then
  calls `baza_register_agronomist`, which REJECTED the call because the account row already
  existed ("already has a BazaAgronome profile"), so no `agronomist_profiles` row was ever
  created. `BazaDashboardPage` requires an agronomist profile for agronomist accounts and
  showed the misleading "account deactivated" error instead.
- Fix: `baza_register_agronomist` now UPSERTS the account row (setting account_type) and
  upserts the profile (INSERT ... ON CONFLICT (id) DO NOTHING), and repairs the profile's
  ownable fields. Re-running is safe.
- Data repair: for every existing `baza_accounts` row with account_type 'agronomist' that has
  no `agronomist_profiles` row, insert a minimal pending profile (is_verified = false) so all
  current agronomists get a working dashboard again. Their profile details can be completed
  from the admin dashboard or by the agronomist after approval.

2. Admin conversation deletion (issue 5)
- New SECURITY DEFINER function `baza_admin_delete_conversation(uuid)`: admin-only. Deletes all
  media objects for the conversation from the private `baza-media` storage bucket, then deletes
  the conversation row (messages cascade via FK).
- RLS: new DELETE policy on `baza_conversations` for admins. (The authenticated-role table
  DELETE grant already exists on this database; the policy previously did not.)

3. Initial rating when creating an agronomist in admin (issue 5)
- The `rating_avg`/`rating_count`/`rank_score` columns are already locked from self-edits via
  SECURITY DEFINER functions; the service-role edge function writes them directly. No schema
  change needed; the create form gains an initial rating option (see app change).

4. Ranking (issue 3) — no change needed
- `baza_refresh_rating` recalculates rating_avg, rating_count and the Bayesian rank_score on
  every review insert/update/delete, and the directory orders by rank_score DESC. Kept as-is.

5. Security changes
- `baza_register_agronomist`: kept SECURITY DEFINER; column-level UPDATE grant on
  `agronomist_profiles` for authenticated now covers only profile-ownable columns
  (title, qualifications, experience_years, specialization, bio, languages, availability,
  location, avatar_url, full_name) — verification, activation, ratings and rank score stay
  admin/system-only. Profile UPDATE policy still requires `id = auth.uid()`.
- Revoked broad table-level ALL on `agronomist_profiles` from anon/authenticated and granted
  SELECT to anon, authenticated (directory/profile reads), and the column-limited UPDATE to
  authenticated only. No anon writes.
*/

-- 1) Self-registration fixes the profile instead of failing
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

  -- Account row: created by the signup trigger; make sure it is the agronomist type.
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
    location = COABLE_PLACEHOLDER;
END;
$$;