/*
# Enforce dashboard permissions in the security rules

1. Purpose
- Until now every content table only allowed full administrators. This migration
  rewrites the rules so dashboard users created by the admin can actually do
  what their permissions allow:
  - "Add content"    -> create testimonials, news, services, hero slides,
                        team members, statistics, jobs and training programs
  - "Update content" -> edit / publish / hide those same items
  - "Delete content" -> remove them
  - "View partnerships" -> read and update (status, notes) partnership
                           applications
  - "View messages"  -> read contact messages and mark them read
  - "Reply by email" stays a UI-level capability (it writes to email_queue,
    which follows the messages rules).

2. Security Changes
- RLS policies on the content tables now accept admins OR the matching
  permission (via the has_permission helper). Public read policies unchanged.
- admin_activity_logs: any signed-in dashboard user can read the trail; only
  admins (and the logging itself) write.
- Re-grants full CRUD to authenticated on the affected tables so the rules, not
  missing grants, decide access.
*/

DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'testimonials','news','services','hero_slides','team_members',
    'website_statistics','job_postings','training_programs'
  ] LOOP
    EXECUTE format('DROP POLICY IF EXISTS "perm_insert" ON public.%I', t);
    EXECUTE format(
      'CREATE POLICY "perm_insert" ON public.%I FOR INSERT TO authenticated
       WITH CHECK (is_admin() OR has_permission(''add_content''))', t);
    EXECUTE format('DROP POLICY IF EXISTS "perm_update" ON public.%I', t);
    EXECUTE format(
      'CREATE POLICY "perm_update" ON public.%I FOR UPDATE TO authenticated
       USING (is_admin() OR has_permission(''edit_content''))
       WITH CHECK (is_admin() OR has_permission(''edit_content''))', t);
    EXECUTE format('DROP POLICY IF EXISTS "perm_delete" ON public.%I', t);
    EXECUTE format(
      'CREATE POLICY "perm_delete" ON public.%I FOR DELETE TO authenticated
       USING (is_admin() OR has_permission(''delete_content''))', t);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated', t);
  END LOOP;
END $$;

-- Partnership applications: view + manage for those with the permission
DROP POLICY IF EXISTS "perm_partnerships_read" ON public.partnership_applications;
CREATE POLICY "perm_partnerships_read" ON public.partnership_applications
FOR SELECT TO authenticated
USING (is_admin() OR has_permission('view_partnerships'));

DROP POLICY IF EXISTS "perm_partnerships_update" ON public.partnership_applications;
CREATE POLICY "perm_partnerships_update" ON public.partnership_applications
FOR UPDATE TO authenticated
USING (is_admin() OR has_permission('view_partnerships'))
WITH CHECK (is_admin() OR has_permission('view_partnerships'));

DROP POLICY IF EXISTS "perm_partnerships_delete" ON public.partnership_applications;
CREATE POLICY "perm_partnerships_delete" ON public.partnership_applications
FOR DELETE TO authenticated
USING (is_admin() OR has_permission('delete_content'));

GRANT SELECT, UPDATE, DELETE ON public.partnership_applications TO authenticated;

-- Contact messages
DROP POLICY IF EXISTS "perm_messages_read" ON public.contact_messages;
CREATE POLICY "perm_messages_read" ON public.contact_messages
FOR SELECT TO authenticated
USING (is_admin() OR has_permission('view_messages'));

DROP POLICY IF EXISTS "perm_messages_update" ON public.contact_messages;
CREATE POLICY "perm_messages_update" ON public.contact_messages
FOR UPDATE TO authenticated
USING (is_admin() OR has_permission('view_messages'))
WITH CHECK (is_admin() OR has_permission('view_messages'));

DROP POLICY IF EXISTS "perm_messages_delete" ON public.contact_messages;
CREATE POLICY "perm_messages_delete" ON public.contact_messages
FOR DELETE TO authenticated
USING (is_admin() OR has_permission('delete_content'));

GRANT SELECT, UPDATE, DELETE ON public.contact_messages TO authenticated;

-- Email queue (reply-by-email writes here)
DROP POLICY IF EXISTS "perm_email_queue_write" ON public.email_queue;
CREATE POLICY "perm_email_queue_write" ON public.email_queue
FOR INSERT TO authenticated
WITH CHECK (is_admin() OR has_permission('reply_email') OR has_permission('view_messages'));

DROP POLICY IF EXISTS "perm_email_queue_read" ON public.email_queue;
CREATE POLICY "perm_email_queue_read" ON public.email_queue
FOR SELECT TO authenticated
USING (is_admin() OR has_permission('view_messages'));

GRANT SELECT, INSERT ON public.email_queue TO authenticated;

-- Activity trail: every dashboard user can read; admins can delete entries
DROP POLICY IF EXISTS "perm_logs_read" ON public.admin_activity_logs;
CREATE POLICY "perm_logs_read" ON public.admin_activity_logs
FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "perm_logs_admin_delete" ON public.admin_activity_logs;
CREATE POLICY "perm_logs_admin_delete" ON public.admin_activity_logs
FOR DELETE TO authenticated USING (is_admin());

GRANT SELECT ON public.admin_activity_logs TO authenticated;

-- Company settings: dashboard users (not just admins) can save settings only
-- if they are admins — keep the existing admin-only update rule, add nothing.
GRANT UPDATE (visits_count, visits_reset_at) ON public.company_settings TO authenticated;
