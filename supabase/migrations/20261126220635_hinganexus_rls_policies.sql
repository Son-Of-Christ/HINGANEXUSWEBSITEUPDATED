/*
# HINGANEXUS RLS policies and grants

1. Security
- RLS enabled on every table.
- Public content (services, hero slides, news, testimonials, team, statistics): anyone reads published rows; only admins write.
- company_settings: anyone reads; only admins update.
- partnership_applications + contact_messages: anyone may INSERT; only admins SELECT/UPDATE/DELETE. Private data never publicly readable.
- profiles: users read/update their own row; admins read all.
- admin_activity_logs: admin only (read + insert).
- Grants: minimum per table for anon + authenticated, matching the policies.

2. Notes
- Policies are idempotent (drop first, then create).
- Ownership checks use auth.uid(); admin checks use the public.is_admin() security definer function.
*/

-- ===================== profiles =====================
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT
TO authenticated USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE
TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- ===================== public content =====================
DROP POLICY IF EXISTS "services_public_read" ON public.services;
CREATE POLICY "services_public_read" ON public.services FOR SELECT
TO anon, authenticated USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "services_admin_insert" ON public.services;
CREATE POLICY "services_admin_insert" ON public.services FOR INSERT
TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "services_admin_update" ON public.services;
CREATE POLICY "services_admin_update" ON public.services FOR UPDATE
TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "services_admin_delete" ON public.services;
CREATE POLICY "services_admin_delete" ON public.services FOR DELETE
TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "hero_public_read" ON public.hero_slides;
CREATE POLICY "hero_public_read" ON public.hero_slides FOR SELECT
TO anon, authenticated USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "hero_admin_insert" ON public.hero_slides;
CREATE POLICY "hero_admin_insert" ON public.hero_slides FOR INSERT
TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "hero_admin_update" ON public.hero_slides;
CREATE POLICY "hero_admin_update" ON public.hero_slides FOR UPDATE
TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "hero_admin_delete" ON public.hero_slides;
CREATE POLICY "hero_admin_delete" ON public.hero_slides FOR DELETE
TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "news_public_read" ON public.news;
CREATE POLICY "news_public_read" ON public.news FOR SELECT
TO anon, authenticated USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "news_admin_insert" ON public.news;
CREATE POLICY "news_admin_insert" ON public.news FOR INSERT
TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "news_admin_update" ON public.news;
CREATE POLICY "news_admin_update" ON public.news FOR UPDATE
TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "news_admin_delete" ON public.news;
CREATE POLICY "news_admin_delete" ON public.news FOR DELETE
TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "testimonials_public_read" ON public.testimonials;
CREATE POLICY "testimonials_public_read" ON public.testimonials FOR SELECT
TO anon, authenticated USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "testimonials_admin_insert" ON public.testimonials;
CREATE POLICY "testimonials_admin_insert" ON public.testimonials FOR INSERT
TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "testimonials_admin_update" ON public.testimonials;
CREATE POLICY "testimonials_admin_update" ON public.testimonials FOR UPDATE
TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "testimonials_admin_delete" ON public.testimonials;
CREATE POLICY "testimonials_admin_delete" ON public.testimonials FOR DELETE
TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "team_public_read" ON public.team_members;
CREATE POLICY "team_public_read" ON public.team_members FOR SELECT
TO anon, authenticated USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "team_admin_insert" ON public.team_members;
CREATE POLICY "team_admin_insert" ON public.team_members FOR INSERT
TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "team_admin_update" ON public.team_members;
CREATE POLICY "team_admin_update" ON public.team_members FOR UPDATE
TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "team_admin_delete" ON public.team_members;
CREATE POLICY "team_admin_delete" ON public.team_members FOR DELETE
TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "stats_public_read" ON public.website_statistics;
CREATE POLICY "stats_public_read" ON public.website_statistics FOR SELECT
TO anon, authenticated USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "stats_admin_insert" ON public.website_statistics;
CREATE POLICY "stats_admin_insert" ON public.website_statistics FOR INSERT
TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "stats_admin_update" ON public.website_statistics;
CREATE POLICY "stats_admin_update" ON public.website_statistics FOR UPDATE
TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "stats_admin_delete" ON public.website_statistics;
CREATE POLICY "stats_admin_delete" ON public.website_statistics FOR DELETE
TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "settings_public_read" ON public.company_settings;
CREATE POLICY "settings_public_read" ON public.company_settings FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "settings_admin_update" ON public.company_settings;
CREATE POLICY "settings_admin_update" ON public.company_settings FOR UPDATE
TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ===================== private submissions =====================
DROP POLICY IF EXISTS "partnership_public_insert" ON public.partnership_applications;
CREATE POLICY "partnership_public_insert" ON public.partnership_applications FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "partnership_admin_read" ON public.partnership_applications;
CREATE POLICY "partnership_admin_read" ON public.partnership_applications FOR SELECT
TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "partnership_admin_update" ON public.partnership_applications;
CREATE POLICY "partnership_admin_update" ON public.partnership_applications FOR UPDATE
TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "partnership_admin_delete" ON public.partnership_applications;
CREATE POLICY "partnership_admin_delete" ON public.partnership_applications FOR DELETE
TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "contact_public_insert" ON public.contact_messages;
CREATE POLICY "contact_public_insert" ON public.contact_messages FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "contact_admin_read" ON public.contact_messages;
CREATE POLICY "contact_admin_read" ON public.contact_messages FOR SELECT
TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "contact_admin_update" ON public.contact_messages;
CREATE POLICY "contact_admin_update" ON public.contact_messages FOR UPDATE
TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "contact_admin_delete" ON public.contact_messages;
CREATE POLICY "contact_admin_delete" ON public.contact_messages FOR DELETE
TO authenticated USING (public.is_admin());

-- ===================== activity logs =====================
DROP POLICY IF EXISTS "logs_admin_read" ON public.admin_activity_logs;
CREATE POLICY "logs_admin_read" ON public.admin_activity_logs FOR SELECT
TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "logs_admin_insert" ON public.admin_activity_logs;
CREATE POLICY "logs_admin_insert" ON public.admin_activity_logs FOR INSERT
TO authenticated WITH CHECK (public.is_admin());

-- ===================== Grants =====================
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (full_name, avatar_url, company) ON public.profiles TO authenticated;

GRANT SELECT ON public.services TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.services TO authenticated;
GRANT SELECT ON public.hero_slides TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.hero_slides TO authenticated;
GRANT SELECT ON public.news TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.news TO authenticated;
GRANT SELECT ON public.testimonials TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.testimonials TO authenticated;
GRANT SELECT ON public.team_members TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.team_members TO authenticated;
GRANT SELECT ON public.website_statistics TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.website_statistics TO authenticated;
GRANT SELECT ON public.company_settings TO anon, authenticated;
GRANT UPDATE ON public.company_settings TO authenticated;

GRANT INSERT ON public.partnership_applications TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.partnership_applications TO authenticated;
GRANT INSERT ON public.contact_messages TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.contact_messages TO authenticated;

GRANT SELECT, INSERT ON public.admin_activity_logs TO authenticated;
