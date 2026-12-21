import { useEffect } from 'react';

const SITE_URL = 'https://hinganexus.com';

interface SeoOptions {
  title: string;
  description?: string;
  image?: string;
  type?: string;
  /** Path for the canonical URL, e.g. "/services" */
  path?: string;
  /** JSON-LD structured data objects injected for search engines and AI platforms */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  /** Extra meta keywords for this page (merged with the global set in index.html) */
  keywords?: string[];
  /** Private pages (dashboards, login) that must stay out of search results */
  noindex?: boolean;
}

const DEFAULT_ROBOTS = 'index, follow, max-image-preview:large, max-snippet:-1';

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(url: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', url);
}

function setJsonLd(data: Record<string, unknown>[]) {
  document.head.querySelectorAll('script[data-page-jsonld]').forEach((el) => el.remove());
  for (const obj of data) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-page-jsonld', 'true');
    script.textContent = JSON.stringify(obj);
    document.head.appendChild(script);
  }
}

/** Sets per-page title, description, canonical, Open Graph, Twitter and JSON-LD tags. */
export function useSeo({ title, description, image, type = 'website', path, jsonLd, keywords, noindex = false }: SeoOptions) {
  useEffect(() => {
    const url = `${SITE_URL}${path ?? window.location.pathname}`;
    document.title = title;
    if (description) setMeta('name', 'description', description);
    setMeta('property', 'og:title', title);
    if (description) setMeta('property', 'og:description', description);
    if (description) setMeta('name', 'twitter:description', description);
    if (keywords?.length) {
      const base = document.head.querySelector<HTMLMetaElement>('meta[name="keywords"]')?.content ?? '';
      setMeta('name', 'keywords', [...base.split(', ').filter(Boolean), ...keywords].join(', '));
    }
    if (image) setMeta('property', 'og:image', image);
    setMeta('property', 'og:type', type);
    setMeta('property', 'og:url', url);
    setMeta('name', 'twitter:title', title);
    setCanonical(url);
    setMeta('name', 'robots', noindex ? 'noindex, nofollow' : DEFAULT_ROBOTS);
    if (jsonLd) setJsonLd(Array.isArray(jsonLd) ? jsonLd : [jsonLd]);
    return () => {
      document.head.querySelectorAll('script[data-page-jsonld]').forEach((el) => el.remove());
      if (noindex) setMeta('name', 'robots', DEFAULT_ROBOTS);
    };
  }, [title, description, image, type, path, jsonLd, keywords, noindex]);
}

export const ORG_JSONLD: Record<string, unknown> = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'HINGANEXUS Company Ltd',
  alternateName: 'HINGANEXUS',
  url: SITE_URL,
  logo: `${SITE_URL}/og-image.png`,
  description:
    'Modern agriculture company in Musanze, Northern Province Rwanda: greenhouse farming, livestock farming, agricultural innovation, seedling and fruit supply, and agribusiness partnership programs.',
  email: 'hinganexus@gmail.com',
  telephone: ['+250786802046', '+250789001717', '+250785458821'],
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Musanze',
    addressRegion: 'Northern Province',
    addressCountry: 'RW',
  },
  areaServed: ['Rwanda', 'East Africa'],
  knowsAbout: [
    'Greenhouse farming Rwanda',
    'Livestock farming Rwanda',
    'Agricultural grants Rwanda',
    'Suppliers of seeds and fruits Rwanda',
    'Irish potato seeds Rwanda',
    'Fruit seeds suppliers Africa',
    'Agricultural technology Rwanda',
    'Agri-tech and IoT in agriculture',
    'Climate-smart agriculture East Africa',
    'Government and institutional agriculture partnerships',
    'Agribusiness Musanze',
    'Agricultural internships Rwanda',
  ],
  knowsLanguage: ['en', 'rw', 'fr'],
};

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}
