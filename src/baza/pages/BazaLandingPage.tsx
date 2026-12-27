import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Bug,
  ChevronDown,
  CloudSun,
  Droplets,
  Leaf,
  LineChart,
  Lock,
  MessageCircle,
  Mic,
  Camera,
  ShieldCheck,
  Sprout,
  Stethoscope,
  Tractor,
  UserPlus,
  Users,
  Star,
  Search,
  Languages,
} from 'lucide-react';
import { useSeo, breadcrumbJsonLd } from '@/hooks/useSeo';
import { Reveal } from '@/components/ui';
import { useBazaT } from '@/baza/i18n';
import { LanguageSelect } from '@/baza/components/bits';
import { AgronomistCard } from '@/baza/components/AgronomistDirectory';
import { useBazaAccount } from '@/baza/useBazaAccount';
import { useBazaSettings } from '@/baza/useBazaSettings';
import { fetchAgronomists } from '@/baza/api';
import type { AgronomistProfile } from '@/baza/types';

const TOPICS = [
  { icon: Bug, title: 'Pests & crop diseases', text: 'Fall armyworm, late blight, bacterial wilt, aphids and more — send a photo for a faster diagnosis.' },
  { icon: Leaf, title: 'Soil health & fertilizers', text: 'Soil testing, liming acidic soils, compost, fertilizer rates and timing.' },
  { icon: Sprout, title: 'Seeds & planting', text: 'Choosing certified seed, Irish potato seed, spacing, planting calendars and nursery care.' },
  { icon: Tractor, title: 'Livestock & poultry', text: 'Feeding, housing, vaccination schedules and common animal health questions.' },
  { icon: Droplets, title: 'Irrigation & water', text: 'Drip irrigation, rainwater harvesting and water-saving practices.' },
  { icon: CloudSun, title: 'Climate-smart farming', text: 'Adapting to drought and heavy rain, mulching, agroforestry and resilient varieties.' },
  { icon: LineChart, title: 'Agribusiness & markets', text: 'Post-harvest handling, storage, record keeping and access to finance.' },
  { icon: Stethoscope, title: 'Greenhouse production', text: 'Greenhouse crops, ventilation, fertigation and integrated pest management.' },
];

const FAQ = [
  {
    q: 'What is BazaAgronome?',
    a: 'BazaAgronome ("Ask an Agronomist") is an online agricultural consultation service by HINGANEXUS in Musanze, Rwanda. Farmers chat privately with verified agronomists using text, photos and voice notes.',
  },
  {
    q: 'How much does it cost to ask an agronomist?',
    a: 'Creating a BazaAgronome Farmer account and sending questions to an agronomist is totaly free.',
  },
  {
    q: 'Who are the agronomists?',
    a: 'Every agronomist is registered and verified by the HINGANEXUS team. Each profile shows qualifications, years of experience, specialization, location, availability and ratings from farmers.',
  },
  {
    q: 'Which languages can I use?',
    a: 'The platform is available in Kinyarwanda, English, French and Kiswahili. You can write to your agronomist in the language you are most comfortable with.',
  },
  {
    q: 'Can I send photos of my crops or a voice message?',
    a: 'Yes. You can send text messages, photos of crops, soil or animals, and record voice notes directly from your phone or computer.',
  },
  {
    q: 'Are my conversations private?',
    a: 'Yes. Conversations are only visible to you and your agronomist, with oversight by HINGANEXUS administrators for quality and safety. Messages, photos and voice notes are automatically deleted after 6 months.',
  },
  {
    q: 'How are agronomists ranked?',
    a: 'Farmers who have consulted an agronomist can give a 1–5 star rating. Rankings use a fair weighted average that accounts for the number of reviews, so a single rating cannot push an agronomist to the top.',
  },
  {
    q: 'Why Join BazaAgronome as an Agronomist',
    a: 'You are joining a panel of Agronomists which can be reached for Agriculture research and Consultation. Also if you get Higher Rating you receive Award Provided by HingaNexus to the Top Agronomists',
  },
    {
    q: 'Why Registering an Agronomist Account is Paid while Farmers account is free',
    a: 'Our current registration model helps us attract committed agronomists with relevant professional expertise and build a trusted network where farmers can access reliable agricultural advice. However, we believe financial barriers should not limit participation  With support from donors, development partners, and agricultural institutions, our long-term vision is to eliminate registration fees and make BazaAgronome completely free for both farmers and agronomists.', 
  },
];

const SEO_DESCRIPTION =
  'BazaAgronome – Ask an Agronomist online. Free agricultural consultation in Rwanda with verified agronomists: crop diseases, soil, seeds, livestock and climate-smart farming advice by chat, photo and voice note in Kinyarwanda, English, French and Kiswahili.';

export function BazaLandingPage() {
  const { t } = useBazaT();
  const { hash } = useLocation();
  const { user, account } = useBazaAccount();
  const settings = useBazaSettings();
  const [agronomists, setAgronomists] = useState<AgronomistProfile[]>([]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const jsonLd = useMemo(
    () => [
      breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'BazaAgronome – Ask an Agronomist', path: '/baza-agronome' },
      ]),
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: 'BazaAgronome – Ask an Agronomist',
        alternateName: [
          'BazaAgronome',
          'Baza Agronome',
          'BazaAgoronome',
          'Baza Agronorome',
          'Baza Agronome Rwanda',
          'Ask an Agronomist',
          'Ask an Agronomist Rwanda',
          'Ask Experts',
          'Demander à un agronome',
          'Consultation agricole Rwanda',
          'Uliza mtaalamu wa kilimo',
          'Baza umuhanga mu buhinzi',
          "Baza Inzobere m'ubyuhinzi",
          "Baza Inzobere mu by'ubworozi",
        ],
        serviceType: 'Agricultural consultation',
        description: SEO_DESCRIPTION,
        url: 'https://WWW.hinganexus.com/baza-agronome',
        provider: { '@type': 'Organization', name: 'HINGANEXUS Company Ltd', url: 'https://WWW.hinganexus.com' },
        areaServed: [
          { '@type': 'Country', name: 'Rwanda' },
          { '@type': 'Place', name: 'East Africa' },
        ],
        availableLanguage: ['rw', 'en', 'fr', 'sw'],
        audience: { '@type': 'Audience', audienceType: 'Farmers, agripreneurs, cooperatives and agriculture students' },
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'RWF', description: 'Free account and consultation requests' },
        keywords:
          'BazaAgronome, Baza Agronome, BazaAgoronome, Ask an Agronomist, Ask an Agronomist Rwanda, Ask experts, agriculture consultancy, agricultural consultation Rwanda, consultation agricole, conseil agricole en ligne, demander à un agronome, agronome Rwanda, uliza mtaalamu wa kilimo, ushauri wa kilimo, baza umuhanga mu buhinzi, saba umuhanga w\'ubuhinzi, baza inzobere m\'ubyuhinzi, baza inzobere mu by\'ubworozi, online agricultural advice, agricultural experts in Rwanda, agronomist Rwanda, farming advice Kinyarwanda, livestock farming advice, livestock consultancy, crop disease help, plant disease diagnosis, soil testing advice, livestock vet advice, climate-smart farming advice',
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: FAQ.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'BazaAgronome – Ask an Agronomist',
        url: 'https://WWW.hinganexus.com/baza-agronome',
        description: SEO_DESCRIPTION,
        inLanguage: ['rw', 'en', 'fr', 'sw'],
        isPartOf: { '@type': 'WebSite', name: 'HINGANEXUS', url: 'https://WWW.hinganexus.com' },
        about: {
          '@type': 'Thing',
          name: 'Agricultural consultation',
          alternateName: ['Baza Agronome', 'Ask an Agronomist', 'Baza Inzobere m\'ubyuhinzi', 'Consultation agricole', 'Uliza mtaalamu wa kilimo', 'Baza umuhanga mu buhinzi'],
        },
      },
    ],
    []
  );

  useSeo({
    title: 'BazaAgronome – Ask an Agronomist | Agricultural Consultation Rwanda',
    description: SEO_DESCRIPTION,
    path: '/baza-agronome',
    keywords: [
      'BazaAgronome',
      'Baza Agronome',
      'Bazagoronome',
      'BazaAgoronome',
      'Baza Agoronome',
      'BazaAgoronome',
      'Baza Agronorome',
      'Baza Agronome Rwanda',
      'Ask an Agronomist',
      'Ask an Agronomist Rwanda',
      'Ask agronomist online',
      'Ask experts',
      'Ask agriculture experts',
      'Agriculture consultancy',
      'Agriculture consultancy Rwanda',
      'Agricultural consultancy services',
      'Agricultural consultation Rwanda',
      'Consultation agricole',
      'Conseil agricole en ligne',
      'Demander à un agronome',
      'Parler à un agronome',
      'Agronome Rwanda',
      'Uliza mtaalamu wa kilimo',
      'Ushauri wa kilimo',
      'Mshauri wa kilimo',
      'Baza umuhanga mu buhinzi',
      'Saba umuhanga w\'ubuhinzi',
      'Baza umuhinzi',
      "Baza Inzobere m'ubyuhinzi",
      "Baza Inzobere mu by'ubworozi",
      'Online agricultural advice',
      'Crop disease help Rwanda',
      'Livestock advice Rwanda',
      'Livestock farming consultancy',
      'Farming advice Kinyarwanda',
    ],
    jsonLd,
  });

  useEffect(() => {
    fetchAgronomists(6).then(setAgronomists).catch(() => setAgronomists([]));
  }, []);

  useEffect(() => {
    if (!hash) return;
    const id = window.setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 150);
    return () => window.clearTimeout(id);
  }, [hash]);

  const signedIn = Boolean(user && account);

  return (
    <div className="pt-18">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-dark-950 via-primary-900 to-primary-700 py-20 text-white sm:py-28">
        <div className="pointer-events-none absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-primary-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 left-0 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />
        <div className="container-xl relative grid items-center gap-12 lg:grid-cols-[1.15fr_1fr]">
          <div className="animate-fade-up">
            <div className="flex flex-wrap items-center gap-3">
              <span className="eyebrow bg-white/10 text-primary-200">{t('brand')} · {t('tagline')}</span>
              <LanguageSelect dark />
            </div>
            <h1 className="mt-6 font-display text-4xl font-bold leading-tight sm:text-5xl">
              {t('heroTitle')}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-primary-100 sm:text-lg">{t('heroText')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {signedIn ? (
                <Link to="/baza-agronome/dashboard" className="btn btn-primary">
                  {t('openDashboard')} <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link to="/baza-agronome/register" className="btn btn-primary">
                    {t('startFree')} <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link to="/baza-agronome/register?as=agronomist" className="btn border border-white/30 bg-white/5 text-white hover:bg-white/15">
                    {t('iAmAgronomist')}
                  </Link>
                </>
              )}
            </div>
            <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-primary-100">
              <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary-300" /> {t('verified')}</li>
              <li className="flex items-center gap-2"><Languages className="h-4 w-4 text-primary-300" /> Kinyarwanda · English · Français · Kiswahili</li>
              <li className="flex items-center gap-2"><Lock className="h-4 w-4 text-primary-300" /> {t('privacyNote').split('.')[0]}</li>
            </ul>
          </div>

          <div className="grid gap-4 animate-fade-up [animation-delay:150ms]">
            <OptionCard
              icon={Users}
              title={t('optFarmer')}
              text={t('optFarmerDesc')}
              to={signedIn ? '/baza-agronome/dashboard' : '/baza-agronome/register'}
            />
            <OptionCard icon={Stethoscope} title={t('optAgronomist')} text={t('optAgronomistDesc')} to="/baza-agronome/register?as=agronomist" />
            <OptionCard icon={Sprout} title={t('optAbout')} text={t('optAboutDesc')} to="#about" />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="container-xl py-20">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">{t('howItWorks')}</span>
          <h2 className="mt-4 text-3xl font-bold text-dark-900 sm:text-4xl">Online agricultural advice in four simple steps</h2>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: UserPlus, title: t('step1'), text: t('step1Text') },
            { icon: Search, title: t('step2'), text: t('step2Text') },
            { icon: MessageCircle, title: t('step3'), text: t('step3Text') },
            { icon: Star, title: t('step4'), text: t('step4Text') },
          ].map((s, i) => (
            <Reveal key={s.title} delay={i * 80}>
              <div className="relative h-full rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
                <span className="absolute right-5 top-5 font-display text-4xl font-bold text-primary-50">{i + 1}</span>
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                  <s.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 font-display text-lg font-semibold text-dark-900">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap justify-center gap-6 text-sm text-gray-600">
          <span className="flex items-center gap-2"><MessageCircle className="h-4 w-4 text-primary-500" /> Text</span>
          <span className="flex items-center gap-2"><Camera className="h-4 w-4 text-primary-500" /> {t('photo')}</span>
          <span className="flex items-center gap-2"><Mic className="h-4 w-4 text-primary-500" /> {t('voiceNote')}</span>
        </div>
      </section>

      {/* Agronomists */}
      {agronomists.length > 0 ? (
        <section className="bg-surface py-20">
          <div className="container-xl">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="eyebrow">{t('verified')}</span>
                <h2 className="mt-4 text-3xl font-bold text-dark-900 sm:text-4xl">{t('topAgronomists')}</h2>
                <p className="mt-2 max-w-xl text-gray-600">Agricultural experts in Rwanda, ranked fairly by farmer ratings.</p>
              </div>
              <Link to={signedIn ? '/baza-agronome/dashboard' : '/baza-agronome/register'} className="btn btn-outline">
                {t('chat')} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {agronomists.map((a) => (
                <AgronomistCard key={a.id} agronomist={a} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Topics */}
      <section className="container-xl py-20">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">{t('topicsTitle')}</span>
          <h2 className="mt-4 text-3xl font-bold text-dark-900 sm:text-4xl">Agricultural consultation for every farm challenge</h2>
          <p className="mt-4 text-gray-600">
            From smallholder plots in Musanze to commercial greenhouses and livestock farms across Rwanda and East Africa.
          </p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TOPICS.map((topic, i) => (
            <Reveal key={topic.title} delay={(i % 4) * 70}>
              <div className="group h-full rounded-2xl border border-gray-100 bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-md">
                <topic.icon className="h-7 w-7 text-primary-500 transition-transform group-hover:scale-110" />
                <h3 className="mt-4 font-display text-base font-semibold text-dark-900">{topic.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{topic.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* About */}
      <section id="about" className="scroll-mt-24 bg-dark-900 py-20 text-white">
        <div className="container-xl grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="eyebrow bg-white/10 text-primary-200">{t('optAbout')}</span>
            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">{t('aboutTitle')}</h2>
            <p className="mt-5 whitespace-pre-line leading-relaxed text-gray-300">{settings?.about_text || t('aboutText')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/about" className="btn border border-white/20 bg-white/5 text-white hover:bg-white/15">About HINGANEXUS</Link>
              <Link to="/services" className="btn border border-white/20 bg-white/5 text-white hover:bg-white/15">Our services</Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: ShieldCheck, title: t('verified'), text: 'Agronomists registered and verified by HINGANEXUS' },
              { icon: Lock, title: 'Private', text: 'Conversations visible only to you and your agronomist' },
              { icon: Languages, title: '4 languages', text: 'Kinyarwanda, English, French and Kiswahili' },
              { icon: Star, title: 'Fair ratings', text: 'Only farmers who consulted can rate' },
            ].map((f) => (
              <div key={f.title} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <f.icon className="h-6 w-6 text-primary-300" />
                <p className="mt-3 font-display text-sm font-semibold">{f.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-gray-400">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="container-xl py-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-center text-3xl font-bold text-dark-900 sm:text-4xl">{t('faqTitle')}</h2>
          <div className="mt-10 divide-y divide-gray-100 rounded-2xl border border-gray-100 bg-white">
            {FAQ.map((f, i) => (
              <div key={f.q}>
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  aria-expanded={openFaq === i}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <h3 className="font-display text-base font-semibold text-dark-900">{f.q}</h3>
                  <ChevronDown className={`h-5 w-5 shrink-0 text-gray-400 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
                </button>
                <div className={`grid transition-all duration-300 ${openFaq === i ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                  <p className="overflow-hidden px-6 text-sm leading-relaxed text-gray-600">
                    <span className="block pb-5">{f.a}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link to={signedIn ? '/baza-agronome/dashboard' : '/baza-agronome/register'} className="btn btn-primary">
              {signedIn ? t('openDashboard') : t('startFree')} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function OptionCard({ icon: Icon, title, text, to }: { icon: typeof Users; title: string; text: string; to: string }) {
  const cls =
    'group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur transition-all hover:-translate-y-0.5 hover:border-primary-300/50 hover:bg-white/10';
  const body = (
    <>
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-400/20 text-primary-200 transition-colors group-hover:bg-primary-400 group-hover:text-white">
        <Icon className="h-6 w-6" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-base font-semibold text-white">{title}</span>
        <span className="block text-sm text-primary-100/80">{text}</span>
      </span>
      <ArrowRight className="h-5 w-5 text-primary-200 transition-transform group-hover:translate-x-1" />
    </>
  );
  return to.startsWith('#') ? (
    <a href={to} className={cls}>{body}</a>
  ) : (
    <Link to={to} className={cls}>{body}</Link>
  );
}
