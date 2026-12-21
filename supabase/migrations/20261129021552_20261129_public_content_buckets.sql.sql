/*
# Make content image buckets public so uploaded photos display on the website

1. Purpose
- Uploaded photos (team members, testimonials, news, services, hero slides,
  company logo) were stored in PRIVATE storage buckets. The website receives a
  "public URL" for each upload, but private buckets reject anonymous requests,
  so every image on the site appeared broken / showed the fallback background.

2. Changes
- Switch the four content buckets to PUBLIC so their CDN URLs render images
  for all visitors:
  - website-assets (hero slides, testimonial videos, general assets)
  - testimonials
  - news-images
  - company-logo
- `partnership-documents` stays PRIVATE: applicant documents are sensitive and
  are only viewed by admins through short-lived signed URLs.

3. Security
- Public buckets only allow anonymous READ of image/video files; writing is
  still restricted to authenticated admins by the existing storage policies.
- No table data is exposed by this change.
*/

UPDATE storage.buckets SET public = true
WHERE id IN ('website-assets', 'testimonials', 'news-images', 'company-logo');
