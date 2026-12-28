import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Sprout,
  Quote,
  Newspaper,
  Handshake,
  ShieldCheck,
  Leaf,
  TrendingUp,
  Users,
  Award,
  Globe,
  Tractor,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useSeo, ORG_JSONLD, breadcrumbJsonLd } from '@/hooks/useSeo';
import { useContent, Spinner, ErrorState, EmptyState } from '@/hooks/useContent';
import { SectionHeading, Reveal, StatCounter, ContentImage, GradientArtwork } from '@/components/ui';
import { cn, formatDate } from '@/lib/utils';
import type { HeroSlide, Service, NewsArticle, Testimonial, WebsiteStatistic } from '@/lib/types';
import { BazaWidget } from '@/baza/components/BazaWidget';

const whyChoose = [
  { icon: Sprout, title: 'Agricultural Innovation', text: 'We pioneer modern techniques that raise yields and quality.' },
  { icon: Tractor, title: 'Modern Farming Technologies', text: 'Climate control, precision irrigation and data-driven decisions.' },
  { icon: Leaf, title: 'Sustainable Production', text: 'Water-efficient, environmentally responsible farming methods.' },
  { icon: Award, title: 'Quality & Productivity', text: 'Premium standards across everything we grow and raise.' },
  { icon: Handshake, title: 'Strategic Partnerships', text: 'We build lasting collaborations that create shared value.' },
  { icon: Globe, title: 'Agricultural Development', text: 'Contributing to food security and community growth.' },
];

const statIcons: Record<string, typeof TrendingUp> = {
  'trending-up': TrendingUp,
  landmark: Globe,
  beef: Tractor,
  handshake: Handshake,
  users: Users,
};

export function HomePage() {
  useSeo({
    title: 'HINGANEXUS | Modern Agriculture Research & Innovation in Rwanda',
    description:
      'HINGANEXUS is a leading agricultural innovation company in Musanze, Northern Province, Rwanda. Suppliers of seeds, fruits and agricultural products — modern greenhouse farming, sustainable livestock production, agricultural grants and partnerships.',
    path: '/',
    jsonLd: [
      ORG_JSONLD,
      breadcrumbJsonLd([{ name: 'Home', path: '/' }]),
    ],
  });

  const slidesState = useContent<HeroSlide>('hero_slides', {
    filters: { is_published: true },
    order: { column: 'sort_order', ascending: true },
  });
  const servicesState = useContent<Service>('services', {
    filters: { is_published: true },
    order: { column: 'sort_order', ascending: true },
    limit: 3,
  });
  const statsState = useContent<WebsiteStatistic>('website_statistics', {
    filters: { is_published: true },
    order: { column: 'sort_order', ascending: true },
  });
  const newsState = useContent<NewsArticle>('news', {
    filters: { is_published: true },
    order: { column: 'published_at', ascending: false },
    limit: 3,
  });
  const testimonialsState = useContent<Testimonial>('testimonials', {
    filters: { is_published: true },
    order: { column: 'published_at', ascending: false },
    limit: 3,
  });

  return (
    <div>
      <HeroSection state={slidesState} />
      <IntroductionSection />
      <ServicesSection state={servicesState} />
      <WhyChooseSection />
      <ImpactSection state={statsState} />
      <PartnershipCta />
      <NewsSection state={newsState} />
      <TestimonialsPreview state={testimonialsState} />
      <BazaWidget />
    </div>
  );
}

/* ---------------- Hero slider ---------------- */

function HeroSection({
  state,
}: {
  state: { data: HeroSlide[]; loading: boolean; error: string | null };
}) {
  const { data: slides, loading, error } = state;
  const [index, setIndex] = useState(0);
  const count = slides.length;

  const go = useCallback(
    (dir: 1 | -1) => {
      if (count === 0) return;
      setIndex((i) => (i + dir + count) % count);
    },
    [count]
  );

  useEffect(() => {
    if (count < 2) return;
    const timer = setInterval(() => go(1), 6500);
    return () => clearInterval(timer);
  }, [go, count]);

  useEffect(() => {
    if (index >= count) setIndex(0);
  }, [count, index]);

  if (loading) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center bg-dark-900">
        <Spinner label="Loading..." />
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center bg-dark-900 px-4">
        <div className="w-full max-w-md"><ErrorState message={error} /></div>
      </div>
    );
  }

  return (
    <section
      className="relative h-[90vh] min-h-[90vh] overflow-hidden bg-dark-900"
      aria-label="Highlights"
    >
      {slides.map((slide, i) => (
        <div
          key={slide.id}
          className={cn(
            'absolute inset-0 overflow-hidden transition-opacity duration-1000',
            i === index ? 'opacity-100' : 'pointer-events-none opacity-0'
          )}
          aria-hidden={i !== index}
        >
          {slide.image_url ? (
            <div className="absolute inset-0 overflow-hidden">
              <ContentImage
                src={slide.image_url}
                alt={slide.headline}
                className="h-full w-full object-cover animate-ken-burns"
                fallbackVariant="hero"
              />
            </div>
          ) : (
            <GradientArtwork variant="hero" className="h-full w-full" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-dark-950/90 via-dark-900/70 to-dark-900/30" />
        </div>
      ))}

      {count === 0 ? (
        <GradientArtwork variant="hero" className="absolute inset-0" />
      ) : null}

      {/* <div className="container-xl relative z-10 flex h-full flex-col justify-center py-28"> */}
      <div className="container-xl relative z-10 flex h-full flex-col justify-start py-28">
        {slides[index] ? (
          <div key={slides[index].id} className="max-w-3xl animate-fade-up">
            <span className="eyebrow bg-white/10 text-primary-200 backdrop-blur-sm">
              
              Agriculture Research, Innovation & Livestock Farming
            </span>
            <h1 className="mt-6 font-display text-4xl font-bold leading-[1.15] tracking-tight text-white sm:text-5xl lg:text-6xl">
              {slides[index].headline}
            </h1>
            {slides[index].description ? (
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-gray-200 sm:text-lg">
                {slides[index].description}
              </p>
            ) : null}
            <div className="mt-9 flex flex-wrap gap-4">
              {slides[index].cta_primary_label ? (
                <Link to={slides[index].cta_primary_url ?? '/services'} className="btn-primary">
                  {slides[index].cta_primary_label}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : null}
              {slides[index].cta_secondary_label ? (
                <Link to={slides[index].cta_secondary_url ?? '/become-a-partner'} className="btn-secondary">
                  {slides[index].cta_secondary_label}
                </Link>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="max-w-3xl">
            <h1 className="font-display text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
              Growing Innovation. Transforming Agriculture. Building a Sustainable Future.
            </h1>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link to="/services" className="btn-primary">Explore Our Services <ArrowRight className="h-4 w-4" /></Link>
              <Link to="/become-a-partner" className="btn-secondary">Become a Partner</Link>
            </div>
          </div>
        )}

        {count > 1 ? (
          <>
            <div className="absolute bottom-10 left-4 right-4 flex items-center justify-between sm:left-8 sm:right-8">
              <div className="flex gap-2">
                {slides.map((s, i) => (
                  <button
                    key={s.id}
                    onClick={() => setIndex(i)}
                    aria-label={`Go to slide ${i + 1}`}
                    className={cn(
                      'h-2 rounded-full transition-all duration-300',
                      i === index ? 'w-8 bg-primary-400' : 'w-2 bg-white/40 hover:bg-white/70'
                    )}
                  />
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => go(-1)}
                  aria-label="Previous slide"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 text-white backdrop-blur-sm transition hover:bg-white/10"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  onClick={() => go(1)}
                  aria-label="Next slide"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 text-white backdrop-blur-sm transition hover:bg-white/10"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}

/* ---------------- Introduction ---------------- */

function IntroductionSection() {
  return (
    // <section className="container-xl py-20 sm:py-24">
    <section className="container-xl pt-6 pb-20 sm:pt-8 sm:pb-24">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <Reveal>
          <span className="eyebrow">Who We Are</span>
          <h2 className="section-title mt-4">
            Transforming Agriculture Through Innovation and Care
          </h2>
          <p className="mt-5 text-base leading-relaxed text-gray-600 sm:text-lg">
            HINGANEXUS is an agricultural innovation company committed to transforming
            agriculture through modern farming technologies, sustainable greenhouse
            production, and modern livestock farming — producing more food with fewer
            resources while building lasting partnerships.
          </p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {[
              { icon: ShieldCheck, title: 'Quality Assured', text: 'Premium standards from greenhouse to market.' },
              { icon: Leaf, title: 'Water Efficient', text: 'Sustainable irrigation that protects resources.' },
              { icon: Users, title: 'Community Focused', text: 'Growing opportunities for people and partners.' },
              { icon: TrendingUp, title: 'Future Driven', text: 'Continuous investment in agri-technology.' },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                  <item.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold text-dark-900">{item.title}</p>
                  <p className="text-sm text-gray-600">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
          <Link to="/about" className="btn-outline mt-9">
            More About Us <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>
        <Reveal delay={150}>
          <div className="relative">
               <img
      src="/public/pavuro.jpg"
      alt="Modern greenhouse agriculture at HINGANEXUS"
      className="aspect-[4/3] w-full rounded-3xl object-cover shadow-2xl shadow-primary-900/20"
    />
            <div className="absolute -bottom-6 -left-6 hidden rounded-2xl bg-white p-6 shadow-xl sm:block">
              <p className="font-display text-3xl font-bold text-primary-500">
                <StatCounter value={3} suffix="" />
              </p>
              <p className="text-sm font-medium text-gray-600">Core Pillars:<br />Agriculture Research ·  Innovation · LiveStock Farming</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- Services ---------------- */

function ServicesSection({
  state,
}: {
  state: { data: Service[]; loading: boolean; error: string | null };
}) {
  const { data: services, loading, error } = state;
  return (
    <section className="bg-white py-20 sm:py-24">
      <div className="container-xl">
        <SectionHeading
          eyebrow="Our Services"
          title="Modern Solutions for Every Farm"
          description="Three integrated pillars working together to build a productive, sustainable agricultural business."
        />
        {loading ? (
          <Spinner label="Loading services..." />
        ) : error ? (
          <div className="mx-auto mt-10 max-w-md"><ErrorState message={error} /></div>
        ) : services.length === 0 ? (
          <div className="mx-auto mt-10 max-w-md">
            <EmptyState icon={<Sprout className="h-10 w-10" />} title="Services coming soon" />
          </div>
        ) : (
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {services.map((service, i) => (
              <Reveal key={service.id} delay={i * 120}>
                <Link
                  to={`/services#${service.slug}`}
                  className="card group block h-full overflow-hidden hover:shadow-xl"
                >
                  <div className="relative h-52 overflow-hidden">
                    <ContentImage
                      src={service.image_url}
                      alt={service.title}
                      className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                      fallbackVariant={
                        service.slug === 'modern-livestock-farming'
                          ? 'livestock'
                          : service.slug === 'agricultural-innovation'
                            ? 'innovation'
                            : 'greenhouse'
                      }
                    />
                  </div>
                  <div className="p-7">
                    <h3 className="font-display text-xl font-bold text-dark-900 group-hover:text-primary-600">
                      {service.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-gray-600">{service.summary}</p>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600">
                      Learn More
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
        <div className="mt-10 text-center">
          <Link to="/services" className="btn-dark">
            View All Services <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Why choose us ---------------- */

function WhyChooseSection() {
  return (
    <section className="container-xl py-20 sm:py-24">
      <SectionHeading
        eyebrow="Why Choose HINGANEXUS?"
        title="A Partner Committed to Excellence"
        description="Our commitment to innovation, sustainability and quality runs through everything we do."
      />
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {whyChoose.map((item, i) => (
          <Reveal key={item.title} delay={i * 80}>
            <div className="card group h-full p-7 hover:border-primary-200 hover:shadow-lg">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-600 transition-colors group-hover:bg-primary-400 group-hover:text-white">
                <item.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-5 font-display text-lg font-bold text-dark-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-600">{item.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Impact / stats ---------------- */

function ImpactSection({
  state,
}: {
  state: { data: WebsiteStatistic[]; loading: boolean; error: string | null };
}) {
  const { data: stats, loading, error } = state;
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-dark-900 via-primary-800 to-primary-600 py-20">
      <div className="container-xl">
        <SectionHeading
          eyebrow="Our Impact"
          title="Numbers That Keep Growing"
          description="Placeholder figures shown until official company statistics are published by our team."
          light
        />
        {loading ? (
          <Spinner label="Loading statistics..." />
        ) : error ? (
          <div className="mx-auto mt-10 max-w-md"><ErrorState message={error} /></div>
        ) : (
          <div className="mt-12 grid grid-cols-2 gap-8 lg:grid-cols-4">
            {stats.map((stat, i) => {
              const Icon = statIcons[stat.icon] ?? TrendingUp;
              return (
                <Reveal key={stat.id} delay={i * 100}>
                  <div className="text-center">
                    <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-primary-200 backdrop-blur-sm">
                      <Icon className="h-7 w-7" />
                    </span>
                    <p className="mt-4 font-display text-4xl font-bold text-white sm:text-5xl">
                      <StatCounter value={stat.value} suffix={stat.suffix} />
                    </p>
                    <p className="mt-2 text-sm font-medium text-gray-200">{stat.label}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------------- Partnership CTA ---------------- */

function PartnershipCta() {
  return (
    <section className="container-xl py-20 sm:py-24">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary-600 to-primary-400 px-8 py-16 text-center sm:px-16">
          <Handshake className="pointer-events-none absolute -right-8 -top-8 h-48 w-48 text-white/10" />
          <Handshake className="pointer-events-none absolute -bottom-10 -left-10 h-56 w-56 text-white/10" />
          <div className="relative">
            <h2 className="mx-auto max-w-3xl font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Partner With Us to Grow the Future of Agriculture
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-primary-50 sm:text-lg">
              We invite individuals, investors, institutions, and organizations to join
              hands with HINGANEXUS through financial support, grants, technical expertise,
              and strategic partnerships.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-4">
              <Link to="/become-a-partner" className="btn bg-white text-primary-700 hover:bg-primary-50">
                Become a Partner <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/contact" className="btn-secondary">
                Contact Our Team
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ---------------- Latest news ---------------- */

function NewsSection({
  state,
}: {
  state: { data: NewsArticle[]; loading: boolean; error: string | null };
}) {
  const { data: articles, loading, error } = state;
  return (
    <section className="bg-white py-20 sm:py-24">
      <div className="container-xl">
        <SectionHeading
          eyebrow="Latest News"
          title="News & Agricultural Updates"
          description="Company announcements, farming updates and innovation stories."
        />
        {loading ? (
          <Spinner label="Loading news..." />
        ) : error ? (
          <div className="mx-auto mt-10 max-w-md"><ErrorState message={error} /></div>
        ) : articles.length === 0 ? (
          <div className="mx-auto mt-10 max-w-md">
            <EmptyState icon={<Newspaper className="h-10 w-10" />} title="No news yet" description="Check back soon for updates." />
          </div>
        ) : (
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {articles.map((article, i) => (
              <Reveal key={article.id} delay={i * 120}>
                <Link to={`/news/${article.slug}`} className="card group block h-full overflow-hidden hover:shadow-xl">
                  <div className="h-48 overflow-hidden">
                    <ContentImage
                      src={article.image_url}
                      alt={article.title}
                      className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                      fallbackVariant="field"
                    />
                  </div>
                  <div className="p-7">
                    <span className="badge bg-primary-50 text-primary-700">{article.category}</span>
                    <h3 className="mt-3 font-display text-lg font-bold leading-snug text-dark-900 group-hover:text-primary-600">
                      {article.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm text-gray-600">{article.excerpt}</p>
                    <p className="mt-4 text-xs font-medium text-gray-400">{formatDate(article.published_at)}</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
        <div className="mt-10 text-center">
          <Link to="/news" className="btn-outline">
            All News & Updates <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Testimonials preview ---------------- */

function TestimonialsPreview({
  state,
}: {
  state: { data: Testimonial[]; loading: boolean; error: string | null };
}) {
  const { data: testimonials, loading, error } = state;
  return (
    <section className="container-xl py-20 sm:py-24">
      <SectionHeading
        eyebrow="Testimonials"
        title="What Our Partners Say"
        description="Voices from the people and organizations who work with us."
      />
      {loading ? (
        <Spinner label="Loading testimonials..." />
      ) : error ? (
        <div className="mx-auto mt-10 max-w-md"><ErrorState message={error} /></div>
      ) : testimonials.length === 0 ? (
        <div className="mx-auto mt-10 max-w-md">
          <EmptyState
            icon={<Quote className="h-10 w-10" />}
            title="No testimonials yet"
            description="Published testimonials from our partners will appear here."
          />
        </div>
      ) : (
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <Reveal key={t.id} delay={i * 120}>
              <figure className="card h-full p-7">
                <Quote className="h-8 w-8 text-primary-200" />
                <blockquote className="mt-4 text-sm leading-relaxed text-gray-700">
                  {t.message.length > 220 ? `${t.message.slice(0, 220)}…` : t.message}
                </blockquote>
          
<figcaption className="mt-6 flex w-full min-w-0 items-center gap-3 border-t border-gray-100 pt-5">
  <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full">
    <ContentImage
      src={t.image_url}
      alt={t.name}
      className="h-full w-full rounded-full object-cover"
      fallbackVariant="field"
    />
  </div>

  <div className="min-w-0 flex-1">
    <p className="break-words text-sm font-bold text-dark-900">
      {t.name}
    </p>
    <p className="break-words text-xs text-gray-500">
      {[t.position, t.organization].filter(Boolean).join(', ')}
    </p>
  </div>
</figcaption>

              </figure>
            </Reveal>
          ))}
        </div>
      )}
      <div className="mt-10 text-center">
        <Link to="/testimonials" className="btn-outline">
          Read All Testimonials <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
