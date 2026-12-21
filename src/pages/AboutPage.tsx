import { Link } from 'react-router-dom';
import {
  Eye,
  Target,
  HeartHandshake,
  Leaf,
  Lightbulb,
  ArrowRight,
  Users,
  Sprout,
  Mail,
  Phone,
  Crown,
} from 'lucide-react';
import { useSeo, breadcrumbJsonLd } from '@/hooks/useSeo';
import { useContent, Spinner, ErrorState } from '@/hooks/useContent';
import { SectionHeading, Reveal, ContentImage } from '@/components/ui';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';
import type { CompanySettings, TeamMember } from '@/lib/types';

const valueIcons = [Lightbulb, Eye, Leaf, HeartHandshake, Sprout, Users];

export function AboutPage() {
  useSeo({
    title: 'About HINGANEXUS | Modern Agricultural Innovation Company in Musanze, Rwanda',
    description:
      'Meet the team behind HINGANEXUS, the leading agricultural innovation company in Musanze, Northern Province Rwanda. Our vision, mission and experts in modern greenhouse farming, livestock production and sustainable agriculture.',
    path: '/about',
    jsonLd: breadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'About Us', path: '/about' },
    ]),
  });

  const [settings, setSettings] = useState<CompanySettings | null>(null);
  const { data: team, loading, error } = useContent<TeamMember>('team_members', {
    filters: { is_published: true },
    order: { column: 'tier', ascending: true },
  });

  useEffect(() => {
    let cancelled = false;
    supabase
      .from('company_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle()
      .then(({ data }) => {
        if (!cancelled) setSettings((data as CompanySettings) ?? null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const values = (settings?.core_values ?? []) as Array<{ title: string; description: string }>;

  return (
    <div className="pt-18">
      <section className="bg-gradient-to-br from-dark-900 via-primary-800 to-primary-600 py-20">
        <div className="container-xl">
          <SectionHeading
            eyebrow="About Us"
            title={settings?.company_name ?? 'HINGANEXUS'}
            description={settings?.tagline ?? 'Agriculture, Innovation & Livestock Farming'}
            light
          />
        </div>
      </section>

      <section className="container-xl py-16 sm:py-20">
        <div className="grid items-start gap-12 lg:grid-cols-2">
          <Reveal>
            <span className="eyebrow">Our Story</span>
            <h2 className="section-title mt-4">Company Background</h2>
            <p className="mt-5 text-base leading-relaxed text-gray-600">
              {settings?.background ??
                'Our company background will be published here soon.'}
            </p>
            <h3 className="mt-10 font-display text-xl font-bold text-dark-900">Our Approach to Modern Agriculture</h3>
            <p className="mt-3 text-base leading-relaxed text-gray-600">
              {settings?.approach ?? 'Details coming soon.'}
            </p>
            <h3 className="mt-10 font-display text-xl font-bold text-dark-900">Our Commitment to Innovation</h3>
            <p className="mt-3 text-base leading-relaxed text-gray-600">
              {settings?.commitment ?? 'Details coming soon.'}
            </p>
            <h3 className="mt-10 font-display text-xl font-bold text-dark-900">Sustainable Farming Goals</h3>
            <p className="mt-3 text-base leading-relaxed text-gray-600">
              {settings?.sustainability_goals ?? 'Details coming soon.'}
            </p>
          </Reveal>

          <div className="space-y-6">
            <Reveal delay={100}>
              <div className="card p-8">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                  <Eye className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-xl font-bold text-dark-900">Our Vision</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">
                  {settings?.vision ?? 'Our vision will be published here soon.'}
                </p>
              </div>
            </Reveal>
            <Reveal delay={180}>
              <div className="card p-8">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                  <Target className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-xl font-bold text-dark-900">Our Mission</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">
                  {settings?.mission ?? 'Our mission will be published here soon.'}
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="container-xl">
          <SectionHeading
            eyebrow="Core Values"
            title="The Principles That Guide Us"
          />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {values.length > 0
              ? values.map((value, i) => {
                  const Icon = valueIcons[i % valueIcons.length];
                  return (
                    <Reveal key={value.title} delay={i * 80}>
                      <div className="card h-full p-7">
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                          <Icon className="h-5 w-5" />
                        </span>
                        <h3 className="mt-4 font-display text-lg font-bold text-dark-900">{value.title}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-gray-600">{value.description}</p>
                      </div>
                    </Reveal>
                  );
                })
              : <p className="col-span-full text-center text-sm text-gray-500">Core values coming soon.</p>}
          </div>
        </div>
      </section>

      <section className="container-xl py-16 sm:py-20">
        <SectionHeading
          eyebrow="Our Team"
          title="The People Behind HINGANEXUS"
          description="Experienced leadership and dedicated professionals driving agricultural innovation in Rwanda. Team members are shown in organizational hierarchy."
        />
        {loading ? (
          <Spinner label="Loading team..." />
        ) : error ? (
          <div className="mx-auto mt-10 max-w-md"><ErrorState message={error} /></div>
        ) : team.length === 0 ? (
          <p className="mt-10 text-center text-sm text-gray-500">
            Team member profiles will be published here soon.
          </p>
        ) : (
          <div className="mt-12 space-y-10">
            {[0, 1].map((band) => {
              const bandMembers = team.filter((m) =>
                band === 0 ? m.tier <= 2 : m.tier > 2
              );
              if (bandMembers.length === 0) return null;
              return (
                <div key={band}>
                  {band === 1 ? (
                    <p className="mb-6 text-center text-xs font-semibold uppercase tracking-widest text-gray-400">
                      Management & Operations
                    </p>
                  ) : null}
                  <div
                    className={cn(
                      'grid gap-8 sm:grid-cols-2 lg:grid-cols-4',
                      band === 0 ? 'sm:justify-items-center' : ''
                    )}
                  >
                    {bandMembers.map((member, i) => (
                      <Reveal
                        key={member.id}
                        delay={i * 100}
                        className={band === 0 ? 'lg:col-span-1' : undefined}
                      >
                        <div
                          className={cn(
                            'card h-full overflow-hidden text-center',
                            member.tier <= 2 ? 'border-primary-200 shadow-md' : ''
                          )}
                        >
                          <div className="relative">
                            <ContentImage
                              src={member.image_url}
                              alt={`${member.name} — ${member.position} at HINGANEXUS`}
                              className="aspect-square w-full"
                              fallbackVariant="field"
                            />
                            {member.tier <= 2 ? (
                              <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-dark-900/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-white backdrop-blur">
                                <Crown className="h-3 w-3" /> Leadership
                              </span>
                            ) : null}
                          </div>
                          <div className="p-5">
                            <h3 className="font-display text-lg font-bold text-dark-900">{member.name}</h3>
                            <p className="text-sm font-medium text-primary-600">{member.position}</p>
                            {member.bio ? (
                              <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-gray-600">{member.bio}</p>
                            ) : null}
                            <div className="mt-4 space-y-1.5 border-t border-gray-100 pt-4 text-left">
                              {member.email ? (
                                <a
                                  href={`mailto:${member.email}`}
                                  className="flex items-center gap-2 text-xs text-gray-600 transition-colors hover:text-primary-600"
                                >
                                  <Mail className="h-3.5 w-3.5 shrink-0 text-primary-500" />
                                  <span className="truncate">{member.email}</span>
                                </a>
                              ) : null}
                              {member.phone ? (
                                <a
                                  href={`tel:${member.phone.replace(/\s+/g, '')}`}
                                  className="flex items-center gap-2 text-xs text-gray-600 transition-colors hover:text-primary-600"
                                >
                                  <Phone className="h-3.5 w-3.5 shrink-0 text-primary-500" />
                                  {member.phone}
                                </a>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      </Reveal>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="container-xl pb-20">
        <Reveal>
          <div className="rounded-3xl bg-gradient-to-r from-primary-600 to-primary-400 px-8 py-14 text-center">
            <h2 className="font-display text-3xl font-bold text-white">Want to Work With Us?</h2>
            <p className="mx-auto mt-3 max-w-xl text-primary-50">
              Discover how a partnership with HINGANEXUS can create lasting agricultural impact.
            </p>
            <Link to="/become-a-partner" className="btn mt-8 bg-white text-primary-700 hover:bg-primary-50">
              Become a Partner <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
