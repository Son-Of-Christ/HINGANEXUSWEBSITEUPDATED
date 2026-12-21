/*
# Fix anon access to policy helper functions + remove Grants & Opportunities feature

1. Purpose
- Fixes 401 errors ("permission denied for function ...") that logged-out visitors saw on the
  BazaAgronome page and the Grants page. Row-level-security policies on tables that anonymous
  visitors may read reference helper functions (is_admin, baza_is_counterpart, has_permission).
  PostgreSQL checks EXECUTE permission on every function used in a policy expression at query
  start — even if the policy branch would never be true for that visitor. Those helpers had been
  revoked from the anonymous role, so every logged-out read failed.
- Removes the Grants & Opportunities feature entirely per the owner's decision: HINGANEXUS does
  not give grants, it seeks grant funders. That SEO messaging now lives on the
  "Become a Partner" page instead.

2. Security changes
- GRANT EXECUTE ON FUNCTION public.is_admin() TO anon.
  Safe: it is a boolean check keyed on auth.uid(), which is NULL for anonymous visitors, so it
  simply returns false for them. It is only ever used inside RLS policies, never as data.
- GRANT EXECUTE ON FUNCTION public.baza_is_counterpart(uuid) TO anon.
  Safe for the same reason: with auth.uid() NULL the EXISTS finds no rows and returns false.
  It is referenced by the public SELECT policies on agronomist_profiles and baza_accounts.
- has_permission(text) becomes moot: the only policies referencing it were on the
  funding_opportunities table, which is dropped below. No grant change is made to it; it stays
  restricted to authenticated staff as designed.

3. Removed tables
- `funding_opportunities` (Grants & Opportunities feature). The table is empty (verified: 0 rows),
  no other table references it, and the frontend pages using it are being deleted in the same
  change. Dropping it removes its policies, grants and indexes with it.

4. Important notes
- The BazaAgronome cron job, edge functions, storage buckets and all other tables are untouched.
- Migration is idempotent: grants are re-granted harmlessly and the DROP is guarded by IF EXISTS.
*/

GRANT EXECUTE ON FUNCTION public.is_admin() TO anon;
GRANT EXECUTE ON FUNCTION public.baza_is_counterpart(uuid) TO anon;

DROP TABLE IF EXISTS public.funding_opportunities;
