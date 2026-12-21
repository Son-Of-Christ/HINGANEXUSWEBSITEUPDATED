# Project memory

## Product intent & audience

- **Hinganexus**: agricultural innovation platform — public portal, partnership management, admin dashboard — including **BazaAgronome** ("Ask an Agronomist") consultation service and **Grants & Opportunities** listings.
- BazaAgronome: farmers browse/search agronomists, chat (text, photos, voice notes ≤5 min), rate them. Public URL `/baza-agronome` (URL stays fixed even if brand name is edited, preserving links/SEO).
- **Agronomists self-register** via BazaAgronome auth page ("I am an agronomist" toggle); profiles start pending; admin approves via banner — approval makes them directory-visible and enables their inbox. Admin-created agronomists also possible.
- Grants: admins publish verified grants/scholarships/funding/programs at `/grants` (redirects from `/grans`); nothing fabricated — starts empty.
- Audiences: prospective partners, farmers, grant seekers; roles: admin staff, farmer accounts, (pending/verified) agronomist accounts.
- Four-language support (EN, Kinyarwanda, FR, Swahili) across UI, registration, dashboards, notification emails (recipient's language); private chats stay in original language.
- **Editable service name**: `brand_name` column in `baza_settings`, editable in Admin → BazaAgronome Management → Settings ("Service name" field, top). Empty field falls back to "BazaAgronome". Applied site-wide (widget, landing, auth, dashboards, emails) in all four languages via i18n `brand` key resolving from settings; takes effect on next page load, no code changes needed.
- SEO goal: brand variants + agriculture consultancy searches in all four languages surface BazaAgronome across search engines.

## Brand personality & voice

- Modern, production-grade, polished; professional, trust/credibility-oriented tone.
- Floating BazaAgronome icon: professional, pulse animation, subtle; shows logo once uploaded via admin; toggleable in admin settings; label uses editable service name.

## Visual design & UX direction

- React + Vite + Tailwind + Lucide icons (per `.bolt/prompt`); `@/` alias → `src/`; heavy pages lazy-loaded/code-split.
- Nested Outlet routing in `App.tsx`. BazaAgronome auth and dashboard routes render standalone (outside SiteRoute layout) with own logo + language selector; generous top spacing on forms.
- Admin screens follow `AdminNewsPage` CRUD pattern (tables, show/hide toggles, uploads, confirm dialogs). Sections: News, BazaAgronome Management (agronomists, farmers, conversations, reviews, settings), Grants.
- BazaAgronome UX: circular floating homepage button (pulse, editable label "BazaAgronome – Ask an Agronomist"), expands to Farmer / Agronomist / About; navbar + footer links; FAQ/how-it-works page. Button hides while actively scrolling, slides back when scrolling stops.
- Chat: WhatsApp-style — timestamps, date separators, delivery/read ticks, unread badges, photo lightbox, privacy notice. **Unread badges clear optimistically in local state the moment a conversation opens** (realtime-only refresh proved unreliable); clears in header tabs, mobile bottom bar, counters, incl. email-link arrival. `openAndMarkRead` hook wired into both dashboards and conversation-list `onSelect` (null guard for "back").
- Agronomist directory: search + filters (specialization, location, experience, rating); cards with photo, qualifications, star rating, availability, Chat button. Fair weighted ranking (rating + review count), recalculated on new ratings.
- Ratings: 1–5 star popup; "Rate" button always visible in farmer's chat header and under every inbox conversation; logout reminder after ≥1 unrated message.
- Agronomist dashboard: stats/overview, unread, ratings/reviews, inbox, availability controls, profile editing.

## Decisions, constraints & rationale

- Supabase extended, not rebuilt; RLS everywhere; `is_admin()` gates admin. Tables: baza_accounts, agronomist_profiles, baza_conversations, baza_messages, baza_reviews, baza_settings (public-read/admin-write, incl. `brand_name`), funding_opportunities. Signup trigger routes farmer/agronomist/staff.
- Self-registration bug fixed: registration RPC wrote NULL into `languages`; three accounts repaired. Pending approvals surfaced via amber banner in admin.
- Admin farmer management: full CRUD; creation via RPC (relies on signup trigger). Deleting a farmer removes profile pictures from Supabase storage (`deleteStoredFile`).
- Conversation deletion: remove media via Storage API first, then DB rows (direct SQL on storage tables forbidden). Confirmation dialog.
- **Email notifications (two-way)**: farmer→agronomist and agronomist→farmer emails prompting login to dashboard; recipient's language; only first unread message triggers email (anti-spam). Uses editable brand name. Pipeline: Apps Script → Gmail relay (no new paid services).
- **Retention/cleanup**: monthly scheduled job deletes notification email records >3 months and conversations >6 months incl. storage media.
- Only admins verify agronomists; verification/ratings can't be self-edited; admin conversation views audit-logged; admin stats function refuses non-admins.
- **SEO (hidden, structured for crawlability)**: multilingual meta keywords — brand variants incl. misspelling "BazaAgoronome" and Kinyarwanda variants "Baza Inzobere m'ubyuhinzi", "Baza Inzobere mu by'ubworozi" — plus "ask experts" and livestock terms (livestock farming consultancy, cattle/dairy/poultry/vet advice) with KN/FR/SW equivalents. Wired into JSON-LD (Organization + Service/FAQ, service name variants, keywords, topics) and site-wide keyword set; sitemap.xml, robots.txt, llms.txt, no-index on private pages; no SEO content visible on frontend. Five original articles; no fabricated partnerships.
- Build-critical packages (`vite`, `@vitejs/plugin-react`) stay in `dependencies`. Watch for unescaped apostrophes in single-quoted strings (broke build once).

## Open questions & assumptions

- Builds clean; backend flows tested (signup → chat → emails → rating → ranking → admin stats, read-badge fix, monthly retention, editable brand name, SEO expansion). Remaining user steps: deploy, live click-through, register/approve first self-registered agronomist, GSC sitemap submission.
- **Verify live**: full loop — self-register agronomist → admin approval → chat as farmer → badge clears in both dashboards → rate → email notifications both directions → monthly cleanup; also confirm brand-name edit propagates everywhere (incl. emails) and reverts when field emptied.
- New SEO keyword spellings only take effect after search engines re-crawl post-deployment (typically a few days).
- Outstanding: rotate admin password; GSC verification + sitemap submission; confirm live domain is `hinganexus.com`; native-speaker review of Kinyarwanda/Swahili translations.
- Optional future: translation API for auto-translating chat messages.