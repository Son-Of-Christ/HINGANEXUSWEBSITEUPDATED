/*
# Seed starter content and create storage buckets

1. Data
- company_settings row (id=1) with placeholder company information.
- 4 hero slides matching the requested homepage slider.
- 3 services: modern greenhouse farming, modern livestock farming, agricultural innovation.
- 4 placeholder impact statistics (to be replaced with real figures by admins).
- 1 welcome news article.

2. Storage
- Buckets: website-assets, testimonials, news-images, partnership-documents (private), company-logo. All private buckets; images served through their stored URLs after upload.

3. Security
- Image buckets: public read, admin-only write.
- partnership-documents: public INSERT only, admin-only read/delete. Documents stay private.
*/

INSERT INTO public.company_settings (
  id, company_name, tagline, description, vision, mission,
  core_values, approach, address, phone, email, website_url,
  social_links, background, commitment, sustainability_goals
) VALUES (
  1,
  'HINGANEXUS',
  'Agriculture, Innovation & Livestock Farming',
  'HINGANEXUS is an agricultural innovation company committed to transforming agriculture through modern farming technologies, sustainable greenhouse production, and modern livestock farming.',
  'To become a leading agricultural innovation company that feeds communities sustainably while empowering partners through modern farming technologies.',
  'To transform agriculture by combining modern greenhouse technology, responsible livestock farming, and continuous innovation to deliver high-quality food products and lasting partnerships.',
  '[{"title":"Innovation","description":"We embrace modern agricultural technologies to improve productivity and sustainability."},{"title":"Quality","description":"We are committed to the highest standards in every crop and animal we raise."},{"title":"Sustainability","description":"We farm responsibly, protecting natural resources for future generations."},{"title":"Partnership","description":"We believe lasting partnerships create shared growth and impact."},{"title":"Integrity","description":"We act honestly and transparently with our partners and communities."}]'::jsonb,
  'Our approach combines climate-controlled greenhouse production, modern livestock management, and data-driven agricultural innovation to produce more food with fewer resources.',
  NULL, NULL, NULL, NULL,
  '{"linkedin":"","facebook":"","twitter":"","instagram":"","youtube":""}'::jsonb,
  'HINGANEXUS was founded on the belief that modern agriculture is the foundation of food security and economic development. We invest in technology, people, and partnerships.',
  'We are committed to continuous innovation, transparent partnerships, and farming practices that protect soil, water, and animal welfare.',
  'Increase water-efficient production, expand climate-smart greenhouse capacity, and build long-term partnerships that strengthen local food systems.'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.hero_slides (headline, description, cta_primary_label, cta_primary_url, cta_secondary_label, cta_secondary_url, sort_order, is_published)
VALUES
  ('Growing Innovation. Transforming Agriculture. Building a Sustainable Future.', 'HINGANEXUS combines modern greenhouse technology, sustainable production, and modern livestock farming to build the future of agriculture.', 'Explore Our Services', '/services', 'Become a Partner', '/become-a-partner', 1, true),
  ('Modern Greenhouse Farming', 'Climate-controlled greenhouses produce fresh, high-quality vegetables year-round while using water efficiently.', 'Discover Greenhouse Farming', '/services', 'Become a Partner', '/become-a-partner', 2, true),
  ('Modern Livestock Farming', 'Healthy animals, modern housing, and scientific nutrition deliver sustainable, premium livestock production.', 'Explore Livestock Farming', '/services', 'Become a Partner', '/become-a-partner', 3, true),
  ('Agricultural Innovation That Feeds the Future', 'From smart farming technology to research and development, we push the boundaries of what agriculture can achieve.', 'See Our Innovation', '/services', 'Partner With Us', '/become-a-partner', 4, true)
ON CONFLICT DO NOTHING;

INSERT INTO public.services (slug, title, summary, description, icon, features, sort_order, is_published) VALUES
  ('modern-greenhouse-farming', 'Modern Greenhouse Farming',
   'Climate-controlled greenhouse production of premium vegetables with water-efficient, sustainable systems.',
   'HINGANEXUS operates modern greenhouse facilities that use climate control, precision irrigation, and careful crop planning to produce fresh, high-quality vegetables throughout the year. Our greenhouses protect crops from weather extremes, reduce water consumption, and dramatically increase yield per square meter while maintaining exceptional quality.',
   'greenhouse',
   ARRAY['Modern greenhouse technologies','Vegetable production','Climate-controlled farming','Irrigation systems','Water-efficient production','Sustainable crop farming','Greenhouse farming benefits'], 1, true),
  ('modern-livestock-farming', 'Modern Livestock Farming',
   'Scientific livestock management with modern housing, nutrition, breeding, and animal welfare standards.',
   'Our livestock operations combine modern animal housing, welfare-first management, scientific nutrition programs, and careful breeding management. We raise healthy cattle and other livestock with continuous health monitoring, producing premium quality protein sustainably and responsibly.',
   'livestock',
   ARRAY['Modern livestock management','Animal housing and welfare','Animal nutrition','Breeding management','Animal health management','Sustainable livestock production'], 2, true),
  ('agricultural-innovation', 'Agricultural Innovation',
   'Smart farming technology, research and development, and sustainable solutions that drive productivity.',
   'Innovation is at the heart of HINGANEXUS. We invest in smart farming technology, continuous research and development, and sustainable farming solutions that raise productivity across everything we grow and raise. From sensor-driven climate systems to data-supported breeding decisions, we turn agricultural technology into real results.',
   'innovation',
   ARRAY['Smart farming','Agricultural technology','Research and development','Sustainable farming solutions','Productivity and innovation'], 3, true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.website_statistics (label, value, suffix, icon, sort_order, is_published) VALUES
  ('Hectares Under Cultivation', 50, '+', 'landmark', 1, true),
  ('Livestock Raised', 1000, '+', 'beef', 2, true),
  ('Partner Organizations', 25, '+', 'handshake', 3, true),
  ('People Supported', 500, '+', 'users', 4, true)
ON CONFLICT DO NOTHING;

INSERT INTO public.news (slug, title, excerpt, content, category, is_published, published_at) VALUES
  ('welcome-to-hinganexus', 'Welcome to HINGANEXUS: Growing a Sustainable Future',
   'HINGANEXUS launches its new platform to share agricultural innovation, greenhouse production, and livestock farming developments with partners worldwide.',
   'HINGANEXUS is pleased to introduce its new digital home. As an agricultural innovation company, we are committed to transforming agriculture through modern farming technologies, sustainable greenhouse production, and modern livestock farming.

Over the coming months, this news section will share company announcements, agricultural news, greenhouse farming updates, livestock farming updates, innovation projects, company activities, and partnership announcements.

We invite individuals, investors, institutions, and organizations who share our vision to become partners. Together we can build a more productive, sustainable, and food-secure future.',
   'Company News', true, now())
ON CONFLICT (slug) DO NOTHING;

-- ============ Storage buckets ============
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('website-assets', 'website-assets', false),
  ('testimonials', 'testimonials', false),
  ('news-images', 'news-images', false),
  ('partnership-documents', 'partnership-documents', false),
  ('company-logo', 'company-logo', false)
ON CONFLICT (id) DO NOTHING;

-- Image buckets: anyone can read; admins can manage
DROP POLICY IF EXISTS "content_images_public_read" ON storage.objects;
CREATE POLICY "content_images_public_read" ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id IN ('website-assets','testimonials','news-images','company-logo'));

DROP POLICY IF EXISTS "content_images_admin_write" ON storage.objects;
CREATE POLICY "content_images_admin_write" ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id IN ('website-assets','testimonials','news-images','company-logo') AND public.is_admin());

DROP POLICY IF EXISTS "content_images_admin_update" ON storage.objects;
CREATE POLICY "content_images_admin_update" ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id IN ('website-assets','testimonials','news-images','company-logo') AND public.is_admin());

DROP POLICY IF EXISTS "content_images_admin_delete" ON storage.objects;
CREATE POLICY "content_images_admin_delete" ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id IN ('website-assets','testimonials','news-images','company-logo') AND public.is_admin());

-- Partnership documents: PUBLIC insert only, ADMIN read (private)
DROP POLICY IF EXISTS "partnership_docs_public_insert" ON storage.objects;
CREATE POLICY "partnership_docs_public_insert" ON storage.objects FOR INSERT
TO anon, authenticated
WITH CHECK (bucket_id = 'partnership-documents');

DROP POLICY IF EXISTS "partnership_docs_admin_read" ON storage.objects;
CREATE POLICY "partnership_docs_admin_read" ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'partnership-documents' AND public.is_admin());

DROP POLICY IF EXISTS "partnership_docs_admin_delete" ON storage.objects;
CREATE POLICY "partnership_docs_admin_delete" ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'partnership-documents' AND public.is_admin());
