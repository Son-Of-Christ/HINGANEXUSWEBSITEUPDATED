import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sprout, Mail, Phone, MapPin, Linkedin, Facebook, Twitter, Instagram, Youtube,
} from 'lucide-react';
import { NAV_LINKS } from '@/lib/constants';
import { supabase } from '@/lib/supabase';
import type { CompanySettings } from '@/lib/types';

const EXTRA_FOOTER_LINKS: Record<string, { label: string; path: string }> = {
  show_careers: { label: 'Careers', path: '/careers' },
  show_trainings: { label: 'Trainings & Internships', path: '/trainings' },
};

const socialIcons: Record<string, typeof Linkedin> = {
  linkedin: Linkedin, facebook: Facebook, twitter: Twitter,
  instagram: Instagram, youtube: Youtube,
};

export function Footer({ settings }: { settings: CompanySettings | null }) {
  const s = settings;
  const [companyLogoUrl, setCompanyLogoUrl] = useState<string | null>(null);
  const socials = Object.entries(s?.social_links ?? {}).filter(([, url]) => url);
  const extraLinks = Object.entries(EXTRA_FOOTER_LINKS)
    .filter(([key]) => s?.[key as keyof CompanySettings] === true)
    .map(([, link]) => link);

  useEffect(() => {
    let cancelled = false;

    async function loadCompanyLogo() {
      const { data, error } = await supabase.storage
        .from('company-logo')
        .list('', { limit: 1 });

      if (error || !data?.length) {
        if (!cancelled) setCompanyLogoUrl(null);
        return;
      }

      const { data: urlData } = supabase.storage
        .from('company-logo')
        .getPublicUrl(data[0].name);

      if (!cancelled) setCompanyLogoUrl(urlData.publicUrl);
    }

    void loadCompanyLogo();
    return () => { cancelled = true; };
  }, []);

  return (
    <footer className="bg-dark-900 text-gray-300">
      <div className="container-xl py-16">
        <div className="grid gap-12 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white">
  {companyLogoUrl ? (
    <img
      src={companyLogoUrl}
      alt="HingaNexus icon"
      className="h-full w-full rounded-full object-contain"
    />
  ) : (
    <Sprout className="h-5 w-5 text-primary-600" />
  )}
</span>
              <span className="font-display text-xl font-bold text-white">
                {s?.company_name ?? 'HINGANEXUS'}
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-gray-400">
              {s?.tagline ?? 'Agriculture Research, Innovation & Livestock Farming'}
            </p>
            {socials.length > 0 ? (
              <div className="mt-6 flex gap-3">
                {socials.map(([key, url]) => {
                  const Icon = socialIcons[key] ?? Linkedin;
                  return (
                    <a key={key} href={url} target="_blank" rel="noopener noreferrer"
                      aria-label={`Visit our ${key} page`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-gray-300 transition-colors hover:bg-primary-400 hover:text-white">
                      <Icon className="h-4 w-4" />
                    </a>
                  );
                })}
              </div>
            ) : null}
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-widest text-white">Quick Links</h3>
            <ul className="mt-4 space-y-2.5">
              {[NAV_LINKS[0], { label: 'BazaAgronome', path: '/baza-agronome' }, ...NAV_LINKS.slice(4), ...extraLinks].map((link) => (
                <li key={link.label}>
                  <Link to={link.path} className="text-sm text-gray-400 transition-colors hover:text-primary-300">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-widest text-white">Our Services</h3>
            <ul className="mt-4 space-y-2.5">
              {NAV_LINKS.slice(1, 4).map((link) => (
                <li key={link.label}>
                  <Link to={link.path} className="text-sm text-gray-400 transition-colors hover:text-primary-300">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-widest text-white">Contact</h3>
            <ul className="mt-4 space-y-3 text-sm text-gray-400">
              {s?.address ? <li className="flex items-start gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary-300" /><span>{s.address}</span></li> : null}
              {s?.phone ? <li className="flex items-center gap-2.5"><Phone className="h-4 w-4 shrink-0 text-primary-300" /><a href={`tel:${s.phone}`} className="hover:text-primary-300">{s.phone}</a></li> : null}
              {s?.email ? <li className="flex items-center gap-2.5"><Mail className="h-4 w-4 shrink-0 text-primary-300" /><a href={`mailto:${s.email}`} className="hover:text-primary-300">{s.email}</a></li> : null}
              {!s?.address && !s?.phone && !s?.email ? <li className="text-gray-500">Contact details coming soon.</li> : null}
            </ul>
            <div className="mt-6">
              <Link to="/become-a-partner" className="btn bg-primary-400 !py-2.5 text-sm text-white hover:bg-primary-500">Become a Partner</Link>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-xl flex flex-col items-center justify-between gap-3 py-6 text-xs text-gray-500 sm:flex-row">
          <p>© {new Date().getFullYear()} {s?.company_name ?? 'HINGANEXUS'}. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link to="/privacy" className="hover:text-primary-300">Privacy Policy</Link>
            <Link to="/admin" className="hover:text-primary-300">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
