/*
# Fix profiles role constraint to allow 'viewer' role

1. Purpose
- Creating a dashboard user with the "viewer" role failed with
  'new row for relation "profiles" violates check constraint
  "profiles_role_check"'. The live database still had the original constraint
  (role IN ('admin','editor')); an earlier migration intended to widen it to
  include 'viewer' but its conditional check saw the constraint already
  existed and skipped the replacement.

2. Changes
- Drops and recreates the profiles_role_check constraint to allow
  ('admin','editor','viewer'). No data is touched.

3. Security
- No policy changes; roles and permissions enforcement is unchanged.
*/

ALTER TABLE public.profiles DROP CONSTRAINT profiles_role_check;
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_role_check CHECK (role IN ('admin','editor','viewer'));
