/*
# Grants & Opportunities, 6-month chat retention, original articles

1. New tables
- `funding_opportunities`: admin-published grants, scholarships, agricultural funding, government
  programs and development opportunities: title, slug, provider, category, summary, description,
  eligibility, amount, deadline, region, official application link, source link, verified flag,
  published flag. No opportunities are seeded (nothing is fabricated); admins publish verified ones.

2. Retention (chats auto-delete after 6 months)
- `call_baza_cleanup()` posts daily (pg_cron, 03:00 UTC) to the `baza-cleanup` edge function, which
  deletes photos/voice notes from storage and removes messages/conversations older than 6 months.
- app_config keys `baza_cleanup_url` and `baza_cleanup_key` (random shared secret checked by the function).

3. Content
- Seeds original educational articles into `news` (category 'Agricultural News'), skipped if the slug exists.

4. Security
- RLS on funding_opportunities: public reads published rows; staff with add/edit/delete content
  permission (or admins) can manage them.
- call_baza_cleanup is not callable by anon/authenticated.
*/

CREATE TABLE IF NOT EXISTS public.funding_opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL CHECK (char_length(title) BETWEEN 3 AND 200),
  provider text NOT NULL,
  category text NOT NULL DEFAULT 'Grant' CHECK (category IN ('Grant','Scholarship','Agricultural Funding','Government Program','Development Opportunity','Fellowship','Competition')),
  summary text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  eligibility text NOT NULL DEFAULT '',
  amount text,
  deadline date,
  region text NOT NULL DEFAULT 'Rwanda',
  application_url text NOT NULL CHECK (application_url ~* '^https?://'),
  source_url text CHECK (source_url IS NULL OR source_url ~* '^https?://'),
  is_verified boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_funding_pub ON public.funding_opportunities (is_published, deadline);

ALTER TABLE public.funding_opportunities ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.funding_opportunities TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.funding_opportunities TO authenticated;

DROP POLICY IF EXISTS "funding_select" ON public.funding_opportunities;
CREATE POLICY "funding_select" ON public.funding_opportunities FOR SELECT TO anon, authenticated
USING (is_published OR is_admin() OR has_permission('edit_content') OR has_permission('add_content'));
DROP POLICY IF EXISTS "funding_insert" ON public.funding_opportunities;
CREATE POLICY "funding_insert" ON public.funding_opportunities FOR INSERT TO authenticated
WITH CHECK (is_admin() OR has_permission('add_content'));
DROP POLICY IF EXISTS "funding_update" ON public.funding_opportunities;
CREATE POLICY "funding_update" ON public.funding_opportunities FOR UPDATE TO authenticated
USING (is_admin() OR has_permission('edit_content')) WITH CHECK (is_admin() OR has_permission('edit_content'));
DROP POLICY IF EXISTS "funding_delete" ON public.funding_opportunities;
CREATE POLICY "funding_delete" ON public.funding_opportunities FOR DELETE TO authenticated
USING (is_admin() OR has_permission('delete_content'));

-- Retention job -------------------------------------------------------------------

INSERT INTO public.app_config (key, value) VALUES ('baza_cleanup_url', '') ON CONFLICT (key) DO NOTHING;
INSERT INTO public.app_config (key, value)
VALUES ('baza_cleanup_key', replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''))
ON CONFLICT (key) DO NOTHING;

UPDATE public.app_config
SET value = replace((SELECT value FROM public.app_config WHERE key = 'email_dispatcher_url'), 'email-dispatcher', 'baza-cleanup')
WHERE key = 'baza_cleanup_url' AND value = ''
  AND COALESCE((SELECT value FROM public.app_config WHERE key = 'email_dispatcher_url'), '') <> '';

CREATE OR REPLACE FUNCTION public.call_baza_cleanup()
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  SELECT net.http_post(
    url := (SELECT value FROM app_config WHERE key = 'baza_cleanup_url'),
    headers := jsonb_build_object('Content-Type', 'application/json',
      'x-cleanup-key', (SELECT value FROM app_config WHERE key = 'baza_cleanup_key')),
    body := jsonb_build_object('trigger', 'pg_cron'),
    timeout_milliseconds := 30000
  );
$$;
REVOKE EXECUTE ON FUNCTION public.call_baza_cleanup() FROM PUBLIC, anon, authenticated;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'baza-chat-retention') THEN
      PERFORM cron.unschedule('baza-chat-retention');
    END IF;
    PERFORM cron.schedule('baza-chat-retention', '0 3 * * *', 'SELECT public.call_baza_cleanup();');
  END IF;
END $$;

-- Original articles -----------------------------------------------------------------

INSERT INTO public.news (slug, title, excerpt, content, category, is_published, published_at) VALUES
('climate-smart-agriculture-rwanda-practical-guide',
 'Climate-Smart Agriculture in Rwanda: A Practical Guide for Farmers',
 'What climate-smart agriculture means on a Rwandan farm, and practical steps farmers can take to protect yields from erratic rainfall, heat and soil erosion.',
 E'Climate-smart agriculture (CSA) is an approach that aims to do three things at once: increase farm productivity and incomes, help farms adapt to a changing climate, and reduce greenhouse gas emissions where possible. For farmers in Rwanda, where most production depends on rainfall and much of the land is hilly, CSA is not a theory. It is a set of practical choices made every season.\n\nStart with the soil. Terraces, contour bunds and grass strips on slopes slow down runoff and keep fertile topsoil on the field. Mulching with crop residues reduces evaporation, protects the soil from heavy rain and feeds soil organisms as it breaks down. Adding well-made compost or manure improves the soil''s ability to hold water, which matters most during dry spells.\n\nManage water carefully. Small-scale rainwater harvesting, from roof gutters to lined ponds, can supply supplementary irrigation for nurseries and high-value crops. Drip irrigation delivers water directly to roots and uses far less water than flooding. Even simple steps such as planting at the start of reliable rains and watering in the early morning reduce losses.\n\nChoose the right varieties and diversify. Improved, certified seed of drought-tolerant or disease-resistant varieties lowers risk. Intercropping legumes such as beans with maize or cassava adds nitrogen to the soil and spreads risk across several crops. Agroforestry, planting useful trees on farm boundaries or among crops, provides shade, fodder, fruit and firewood while protecting the soil.\n\nIntegrate livestock wisely. Manure from cattle, goats, pigs and poultry is a valuable fertilizer, and fodder crops such as napier grass can be grown on terrace edges where they also stabilise the soil. Good housing and feeding reduce heat stress on animals and improve productivity.\n\nUse information. Weather forecasts delivered by phone, advice from agronomists and records of what worked in previous seasons help farmers make better decisions about when to plant, which inputs to use and how to respond to pests. Digital advisory services such as BazaAgronome on Hinga Nexus let farmers ask a qualified agronomist directly and share photos of the problem.\n\nClimate-smart agriculture is a journey rather than a single technology. Start with one or two practices that fit your farm, observe the results and build from there. Hinga Nexus works with farmers, cooperatives and partners in Musanze and across Rwanda to make these practices accessible.',
 'Agricultural News', true, now() - interval '20 days'),
('how-to-prepare-agricultural-grant-application',
 'How to Prepare a Strong Agricultural Grant or Funding Application',
 'A step-by-step checklist for farmers, cooperatives and agribusinesses in Rwanda and Africa preparing applications for grants, competitions and development funding.',
 E'Agricultural grants and development funding can help farmers, cooperatives, young agripreneurs and agribusinesses invest in equipment, training, irrigation, storage and new technologies. Competition for these opportunities is usually strong, so preparation makes a real difference. This guide summarises good practice that applies to most calls for proposals.\n\nRead the call carefully. Before writing anything, check the eligibility rules: who can apply, the countries or districts covered, the legal registration required, the size of project accepted and any co-financing requirement. Note the deadline and the submission method, and only use the official application link published by the funder.\n\nDefine the problem and your solution. Funders want to understand the specific challenge you are addressing, for example post-harvest losses, low yields or limited market access, who is affected and how your project will improve the situation. Be concrete: which crops or livestock, which location, how many farmers or households.\n\nShow results you can measure. Set realistic objectives and indicators such as yields per hectare, income, number of farmers trained or reduction in losses. Explain how you will collect this information. Clear monitoring builds trust.\n\nPrepare a realistic budget. List each cost with quantities and unit prices, separate investment from running costs and show any contribution you are making yourself. Budgets that are too high or too vague are a common reason for rejection.\n\nDemonstrate capacity. Include registration documents, past achievements, financial records where requested and the experience of the people involved. Partnerships with cooperatives, local authorities or research institutions should be genuine and documented.\n\nExplain sustainability and impact on people and the environment. Describe how activities will continue after funding ends and how the project considers women, youth, climate resilience and soil and water conservation, as many funders prioritise these areas.\n\nProtect yourself from scams. Legitimate funders do not ask applicants to pay fees to receive a grant. Always confirm opportunities on the funder''s official website. The Hinga Nexus Grants and Opportunities page lists opportunities that our team has checked against official sources, together with the official application link.',
 'Agricultural News', true, now() - interval '14 days'),
('quality-irish-potato-seed-rwanda',
 'Why Quality Irish Potato Seed Matters for Farmers in Northern Rwanda',
 'Irish potato is a key crop in Musanze and the Northern Province. Learn why certified seed, good storage and disease management are the foundation of high yields.',
 E'Irish potato is one of the most important food and cash crops in the volcanic highlands of Northern Rwanda, including Musanze, Burera and Nyabihu. The fertile soils and cool climate are well suited to potatoes, but yields depend heavily on one input that is often overlooked: the quality of the seed tubers.\n\nSeed potatoes are living plant material. When farmers replant tubers saved from their own harvest season after season, diseases such as bacterial wilt, viruses and late blight can build up. Infected seed carries these problems into the next crop and spreads them to neighbouring fields, and yields fall steadily over time.\n\nCertified or quality-declared seed is produced under controlled conditions and inspected for disease. It costs more at planting, but healthy plants, uniform emergence and higher yields usually repay the investment. Farmers can also renew a portion of their seed every season and select their own seed only from the healthiest plants of a clean field.\n\nGood practices make the most of good seed. Rotate potatoes with crops from other families, such as beans, maize or wheat, to break disease cycles. Use well-sprouted tubers of the right size, plant at recommended spacing, hill up the soil around plants and apply balanced fertilization based on soil needs. Scout regularly for late blight, especially in wet weather, and remove plants showing bacterial wilt.\n\nStorage matters too. Seed potatoes should be stored in diffused light storage, which produces short, strong sprouts and reduces losses. Ware potatoes for eating or sale are best kept dark, cool and well ventilated.\n\nAt Hinga Nexus we follow developments in potato seed systems and welcome dialogue with seed producers, research institutions and organisations interested in improving access to quality seed for farmers in the Northern Province. Farmers who have questions about potato diseases or seed selection can ask an agronomist through BazaAgronome.',
 'Agricultural News', true, now() - interval '9 days'),
('iot-smart-farming-smallholders-africa',
 'Smart Farming and IoT for Smallholder Farmers in Africa: What Works',
 'Soil moisture sensors, automated greenhouse controls and mobile advisory tools explained: practical agricultural technology for small and medium farms.',
 E'Agricultural technology is often associated with large commercial farms, but many digital and Internet of Things (IoT) tools are now affordable and useful for small and medium producers in Africa. The key is to start with a clear problem and choose a technology that solves it.\n\nSoil moisture sensors measure how much water is available to plant roots. Instead of irrigating on a fixed schedule, farmers can water only when the soil needs it, saving water, energy and labour and avoiding the root diseases caused by over-watering.\n\nGreenhouse monitoring and control systems track temperature and humidity and can automatically open vents, run fans or start drip irrigation. Stable conditions reduce disease pressure on crops such as tomatoes, peppers and strawberries and protect yields when the weather changes suddenly.\n\nWeather stations and forecasts help farmers plan planting, spraying and harvesting. Even simple rain gauges combined with records kept over several seasons improve decision-making.\n\nLivestock technology is growing as well. Record-keeping apps track feeding, breeding and vaccinations, while sensors can monitor water troughs or the temperature of poultry houses.\n\nMobile advisory services connect farmers with experts. With a smartphone, a farmer can photograph a diseased leaf, record a voice question in their own language and receive advice from a qualified agronomist without travelling. BazaAgronome on Hinga Nexus was built for exactly this purpose and supports Kinyarwanda, English, French and Swahili.\n\nTechnology works best alongside good agronomy and training. Hinga Nexus offers training in IoT and smart agriculture and works with partners who share the goal of making practical innovation accessible to farmers in Rwanda and across Africa.',
 'Innovation Projects', true, now() - interval '5 days'),
('food-security-rwanda-role-of-smallholders',
 'Food Security in Rwanda: The Central Role of Smallholder Farmers',
 'How productivity, nutrition, post-harvest handling, markets and advisory services together strengthen food security and rural development in Rwanda.',
 E'Food security means that all people at all times have access to enough safe and nutritious food for an active and healthy life. In Rwanda, as in much of East Africa, smallholder farmers produce a large share of the food that families and markets depend on, which makes them central to every food security strategy.\n\nProductivity is the starting point. Healthy soils, quality seed, appropriate fertilization, timely planting and good pest and disease management all increase how much food each plot produces. Access to reliable agronomic advice helps farmers apply these practices correctly for their crop and location.\n\nNutrition is equally important. Diverse farms that grow vegetables, fruit, legumes and keep small livestock such as poultry or goats improve household diets as well as incomes. Biofortified crop varieties and kitchen gardens are simple ways to add nutrients to family meals.\n\nReducing post-harvest losses protects food that has already been produced. Proper drying, clean storage, hermetic bags and better handling during transport can save a significant part of the harvest of grains, legumes and potatoes.\n\nMarkets and organisation turn production into income. Cooperatives allow farmers to buy inputs together, share equipment, meet quality standards and negotiate better prices. Information about prices and buyers reduces the risk of selling at a loss.\n\nResilience against climate shocks protects all these gains. Climate-smart practices, water harvesting, irrigation and diversified income sources help households withstand dry spells, heavy rains and price changes.\n\nRural development brings these elements together: infrastructure, finance, education, extension services and partnerships between farmers, government programmes, research institutions, development organisations and the private sector. Hinga Nexus contributes through agricultural innovation, training, greenhouse and livestock projects and the BazaAgronome advisory service, and welcomes partners who share this mission.',
 'Agricultural News', true, now() - interval '2 days')
ON CONFLICT (slug) DO NOTHING;
