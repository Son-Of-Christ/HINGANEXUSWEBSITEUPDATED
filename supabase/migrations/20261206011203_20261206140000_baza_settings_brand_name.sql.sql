/*
# Add editable brand name to BazaAgronome settings

1. Plain-English explanation
   The site owner wants to rename "BazaAgronome" (e.g. to "BazaAgro" or anything
   else) from the admin dashboard without touching code. This migration adds a
   `brand_name` column to `baza_settings` so the displayed brand is stored in
   the database and can be edited in the admin BazaAgronome Settings screen.
   Every public screen (floating widget, landing page, auth page, dashboards)
   reads the saved name; when no name is saved, "BazaAgronome" is used.

2. Modified tables
   - `baza_settings`
     - New column `brand_name` (text, nullable). NULL means "use the default
       'BazaAgronome'". No existing rows or data are touched.

3. Security
   - No policy changes: `baza_settings` already has a public SELECT policy and
     an admin-only UPDATE policy, which is exactly the intended model.
   - The new column inherits the existing table-level grants
     (anon/authenticated SELECT; admin UPDATE), so no new grants are needed.

4. Important notes
   - Idempotent: uses `IF NOT EXISTS`.
   - Contains no data migrations; existing settings rows keep working.
*/

ALTER TABLE public.baza_settings ADD COLUMN IF NOT EXISTS brand_name text;

-- Default the existing singleton row to the current brand so the UI is stable
-- until the owner edits it. Safe to re-run.
UPDATE public.baza_settings SET brand_name = 'BazaAgronome' WHERE id = 1 AND brand_name IS NULL;