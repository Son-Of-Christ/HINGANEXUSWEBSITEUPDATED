/*
# Enable Row Level Security on all HINGANEXUS tables

1. Security
- Re-applies ALTER TABLE ... ENABLE ROW LEVEL SECURITY on all 11 public tables.
- Policies and grants already exist from the previous migration; this ensures the tables are actually locked down.

2. Notes
- After this, public read access is limited to published rows per the existing policies, and
  partnership_applications / contact_messages remain insert-only for the public.
*/

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hero_slides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partnership_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_statistics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_activity_logs ENABLE ROW LEVEL SECURITY;
