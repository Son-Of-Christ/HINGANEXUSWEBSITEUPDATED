import { Link } from 'react-router-dom';
import { ArrowRight, Newspaper, CalendarDays, Tag } from 'lucide-react';
import { useSeo, breadcrumbJsonLd } from '@/hooks/useSeo';
import { useContent, Spinner, ErrorState, EmptyState } from '@/hooks/useContent';
import { SectionHeading, Reveal, ContentImage } from '@/components/ui';
import { formatDate } from '@/lib/utils';
import type { NewsArticle } from '@/lib/types';
import DOMPurify from 'dompurify';

export function NewsListPage() {
  useSeo({
    title: 'News & Agricultural Updates Rwanda | Farming, Grants & Innovation | HINGANEXUS',
    description:
      'Agricultural news from Rwanda and East Africa: modern greenhouse farming updates, livestock farming projects, innovation grants, company activities and partnership announcements from HINGANEXUS in Musanze.',
    path: '/news',
    jsonLd: breadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'News', path: '/news' },
    ]),
  });

  const { data: articles, loading, error } = useContent<NewsArticle>('news', {
    filters: { is_published: true },
    order: { column: 'published_at', ascending: false },
  });

  return (
    <div className="pt-18">
      <section className="bg-gradient-to-br from-dark-900 via-primary-800 to-primary-600 py-20">
        <div className="container-xl">
          <SectionHeading
            eyebrow="News & Updates"
            title="Latest From HINGANEXUS"
            description="Company announcements, agricultural news, farming updates and partnership stories."
            light
          />
        </div>
      </section>

      <section className="container-xl py-16 sm:py-20">
        {loading ? (
          <Spinner label="Loading news..." />
        ) : error ? (
          <div className="mx-auto max-w-md"><ErrorState message={error} /></div>
        ) : articles.length === 0 ? (
          <div className="mx-auto max-w-md">
            <EmptyState
              icon={<Newspaper className="h-10 w-10" />}
              title="No articles yet"
              description="News and updates will be published here soon."
            />
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article, i) => (
              <Reveal key={article.id} delay={(i % 3) * 100}>
                <Link
                  to={`/news/${article.slug}`}
                  className="card group flex h-full flex-col overflow-hidden hover:shadow-xl"
                >
                  <div className="h-48 shrink-0 overflow-hidden">
                    <ContentImage
                      src={article.image_url}
                      alt={article.title}
                      className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                      fallbackVariant="field"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-7">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                      <span className="badge bg-primary-50 text-primary-700">
                        <Tag className="h-3 w-3" />
                        {article.category}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-3 w-3" />
                        {formatDate(article.published_at)}
                      </span>
                    </div>
                    <h2 className="mt-3 font-display text-lg font-bold leading-snug text-dark-900 group-hover:text-primary-600">
                      {article.title}
                    </h2>
                    <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-gray-600">
                      {article.excerpt}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600">
                      Read Article <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export function NewsArticlePage({ slug }: { slug: string }) {
  const { data: articles, loading, error } = useContent<NewsArticle>('news', {
    filters: { is_published: true, slug },
  });

  useSeo({
    title: articles[0]
      ? `${articles[0].title} | HINGANEXUS`
      : 'Article | HINGANEXUS',
    description: articles[0]?.excerpt,
    image: articles[0]?.image_url ?? undefined,
    type: 'article',
    path: `/news/${slug}`,
    jsonLd: articles[0]
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: articles[0].title,
            description: articles[0].excerpt,
            image: articles[0].image_url || undefined,
            datePublished: articles[0].published_at,
            author: { '@type': 'Organization', name: 'HINGANEXUS' },
            publisher: {
              '@type': 'Organization',
              name: 'HINGANEXUS',
              url: 'https://hinganexus.com',
            },
            mainEntityOfPage: `https://hinganexus.com/news/${slug}`,
          },
          breadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'News', path: '/news' },
            { name: articles[0].title, path: `/news/${slug}` },
          ]),
        ]
      : undefined,
  });

  if (loading) return <div className="pt-18"><Spinner label="Loading article..." /></div>;
  if (error) {
    return (
      <div className="container-xl py-32 pt-28">
        <div className="mx-auto max-w-md"><ErrorState message={error} /></div>
      </div>
    );
  }

  const article = articles[0];
  if (!article) {
    return (
      <div className="container-xl py-32 pt-28 text-center">
        <h1 className="section-title">Article Not Found</h1>
        <p className="mt-3 text-gray-600">This article may have been unpublished or removed.</p>
        <Link to="/news" className="btn-primary mt-8">Back to News</Link>
      </div>
    );
  }

  return (
    <article className="pt-18">
      <div className="relative bg-dark-900 py-24">
        <ContentImage
          src={article.image_url}
          alt={article.title}
          className="absolute inset-0 h-full w-full"
          fallbackVariant="hero"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-950/95 via-dark-900/70 to-dark-900/50" />
        <div className="container-xl relative">
          <span className="badge bg-primary-400 text-white">{article.category}</span>
          <h1 className="mt-4 max-w-3xl font-display text-3xl font-bold leading-tight text-white sm:text-4xl">
            {article.title}
          </h1>
          <p className="mt-4 flex items-center gap-2 text-sm text-gray-300">
            <CalendarDays className="h-4 w-4" />
            {formatDate(article.published_at)}
          </p>
        </div>
      </div>

      <div className="container-xl py-14">
        <div className="mx-auto max-w-3xl">
          <p className="border-l-4 border-primary-400 pl-5 font-display text-lg font-medium leading-relaxed text-dark-900">
            {article.excerpt}
          </p>
          <div className="mt-8 space-y-5">
           <div
  className="article-content text-base leading-relaxed text-gray-700"
  dangerouslySetInnerHTML={{
    __html: DOMPurify.sanitize(article.content || ''),
  }}
/>
          </div>
          <div className="mt-12 flex items-center justify-between border-t border-gray-100 pt-8">
            <Link to="/news" className="btn-outline">
              <ArrowRight className="h-4 w-4 rotate-180" /> Back to News
            </Link>
            <Link to="/become-a-partner" className="btn-primary">
              Become a Partner
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
