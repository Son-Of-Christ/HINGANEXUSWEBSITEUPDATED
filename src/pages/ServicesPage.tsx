import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Sprout,
  Tractor,
  Lightbulb,
  Droplets,
  Thermometer,
  HeartPulse,
  Microscope,
} from 'lucide-react';
import { useSeo, breadcrumbJsonLd } from '@/hooks/useSeo';
import { useContent, Spinner, ErrorState, EmptyState } from '@/hooks/useContent';
import { SectionHeading, Reveal, ContentImage } from '@/components/ui';
import { cn } from '@/lib/utils';
import type { Service } from '@/lib/types';

const serviceIcons: Record<string, typeof Sprout> = {
  greenhouse: Sprout,
  livestock: Tractor,
  innovation: Lightbulb,
};

const serviceArt: Record<string, 'greenhouse' | 'livestock' | 'innovation'> = {
  'modern-greenhouse-farming': 'greenhouse',
  'modern-livestock-farming': 'livestock',
  'agricultural-innovation': 'innovation',
};

const featureIcons: Record<string, typeof Sprout> = {
  'Irrigation systems': Droplets,
  'Climate-controlled farming': Thermometer,
  'Animal health management': HeartPulse,
  'Research and development': Microscope,
};

export function ServicesPage() {
  useSeo({
    title: 'Services | Greenhouse Farming, Livestock & Seed Supply in Rwanda | HINGANEXUS',
    description:
      'Modern greenhouse farming, sustainable livestock production and agricultural innovation in Musanze, Northern Province Rwanda. Suppliers of seeds, fruits and agricultural products — learn about our services, grants and partnerships for agribusiness growth.',
    path: '/services',
    jsonLd: [
      breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Services', path: '/services' },
      ]),
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'HINGANEXUS Agricultural Services',
        itemListElement: [
          'modern-greenhouse-farming',
          'modern-livestock-farming',
          'agricultural-innovation',
        ].map((slug, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: `https://hinganexus.com/services#${slug}`,
        })),
      },
    ],
  });

  const { data: services, loading, error } = useContent<Service>('services', {
    filters: { is_published: true },
    order: { column: 'sort_order', ascending: true },
  });

  useEffect(() => {
    if (loading) return;
    const hash = window.location.hash.slice(1);
    if (hash) {
      requestAnimationFrame(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }, [loading]);

  return (
    <div className="pt-18">
      <section className="bg-gradient-to-br from-dark-900 via-primary-800 to-primary-600 py-20">
        <div className="container-xl">
          <SectionHeading
            eyebrow="Our Services"
            title="Integrated Modern Agriculture"
            description="From climate-controlled greenhouses to scientific livestock management and smart farming innovation — discover what we do."
            light
          />
        </div>
      </section>

      <section className="container-xl py-16 sm:py-20">
        {loading ? (
          <Spinner label="Loading services..." />
        ) : error ? (
          <div className="mx-auto max-w-md"><ErrorState message={error} /></div>
        ) : services.length === 0 ? (
          <div className="mx-auto max-w-md">
            <EmptyState icon={<Sprout className="h-10 w-10" />} title="No services published yet" />
          </div>
        ) : (
          <div className="space-y-20">
            {services.map((service, i) => {
              const Icon = serviceIcons[service.icon] ?? Sprout;
              const reversed = i % 2 === 1;
              return (
                <article
                  key={service.id}
                  id={service.slug}
                  className="scroll-mt-24"
                >
                  <div
                    className={cn(
                      'grid items-center gap-10 lg:grid-cols-2',
                      reversed && 'lg:[&>*:first-child]:order-2'
                    )}
                  >
                    <Reveal>
                      <ContentImage
                        src={service.image_url}
                        alt={service.title}
                        className="aspect-[4/3] w-full rounded-3xl shadow-xl shadow-primary-900/10"
                        fallbackVariant={serviceArt[service.slug] ?? 'field'}
                      />
                    </Reveal>
                    <Reveal delay={120}>
                      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                        <Icon className="h-6 w-6" />
                      </span>
                      <h2 className="mt-5 font-display text-3xl font-bold tracking-tight text-dark-900">
                        {service.title}
                      </h2>
                      <p className="mt-4 text-base leading-relaxed text-gray-600">
                        {service.description}
                      </p>
                      <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                        {service.features.map((feature) => {
                          const FIcon = featureIcons[feature] ?? CheckCircle2;
                          return (
                            <li key={feature} className="flex items-start gap-2.5">
                              <FIcon className="mt-0.5 h-4.5 w-4.5 h-5 w-5 shrink-0 text-primary-500" />
                              <span className="text-sm font-medium text-dark-900">{feature}</span>
                            </li>
                          );
                        })}
                      </ul>
                      <Link to="/become-a-partner" className="btn-primary mt-8">
                        Partner With Us <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Reveal>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* SEO-rich overview of what HINGANEXUS supplies and supports */}
      <section className="container-xl pb-8">
        <div className="mx-auto max-w-3xl text-sm leading-relaxed text-gray-600">
          <p>
            HINGANEXUS is a trusted agricultural company in Musanze, Northern Province,
            Rwanda. We are <strong>suppliers of seeds, fruits and modern agricultural
            products</strong>, and we run climate-controlled greenhouse projects,
            scientific livestock farms and smart-farming innovation programs. Our work
            attracts <strong>agricultural grants, agribusiness investors and institutional
            partners</strong> who want measurable impact on food security in Rwanda and
            across East Africa. Whether you are a buyer looking for reliable
            <strong> fresh produce suppliers in Rwanda</strong>, an institution supporting
            <strong> livestock farming grants</strong>, a student seeking
            <strong> agricultural internships</strong>, or an organization that wants to
            fund modern farming — our team welcomes your inquiry.
          </p>
        </div>
      </section>
    </div>
  );
}
