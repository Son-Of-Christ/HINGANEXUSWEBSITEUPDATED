import { Quote, MessageSquareQuote, X, PlayCircle } from 'lucide-react';
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useSeo, breadcrumbJsonLd } from '@/hooks/useSeo';
import { useContent, Spinner, ErrorState, EmptyState } from '@/hooks/useContent';
import { SectionHeading, Reveal, ContentImage } from '@/components/ui';
import { formatDate } from '@/lib/utils';
import { useState } from 'react';
import type { Testimonial } from '@/lib/types';

/** Returns a YouTube embed URL, or null when the link is not a YouTube URL. */
function youtubeEmbed(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname === 'youtu.be') {
      return `https://www.youtube.com/embed/${parsed.pathname.slice(1)}`;
    }
    if (parsed.hostname.endsWith('youtube.com') && parsed.pathname.startsWith('/watch')) {
      const v = parsed.searchParams.get('v');
      return v ? `https://www.youtube.com/embed/${v}` : null;
    }
    if (parsed.hostname.endsWith('youtube.com') && parsed.pathname.startsWith('/embed/')) {
      return url;
    }
    return null;
  } catch {
    return null;
  }
}

function VideoPlayer({ url, description }: { url: string; description: string | null }) {
  const embed = youtubeEmbed(url);
  if (embed) {
    return (
      <div className="space-y-3">
        <div className="relative aspect-video overflow-hidden rounded-xl bg-dark-900">
          <iframe
            src={embed}
            title="Testimonial video"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
            className="absolute inset-0 h-full w-full"
          />
        </div>
        {description ? <p className="text-xs leading-relaxed text-gray-500">{description}</p> : null}
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <video src={url} controls preload="metadata" className="w-full rounded-xl bg-dark-900" />
      {description ? <p className="text-xs leading-relaxed text-gray-500">{description}</p> : null}
    </div>
  );
}

export function TestimonialsPage() {
  useSeo({
    title: 'Testimonials & Video Stories | HINGANEXUS Agriculture Rwanda',
    description:
      'Hear from partners, investors, grant supporters and organizations working with HINGANEXUS — photo and video testimonials from modern agriculture and livestock farming projects in Rwanda.',
    path: '/testimonials',
    jsonLd: breadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Testimonials', path: '/testimonials' },
    ]),
  });

  const { data: testimonials, loading, error } = useContent<Testimonial>('testimonials', {
    filters: { is_published: true },
    order: { column: 'published_at', ascending: false },
  });

  return (
    <div className="pt-18">
      <section className="bg-gradient-to-br from-dark-900 via-primary-800 to-primary-600 py-20">
        <div className="container-xl">
          <SectionHeading
            eyebrow="Testimonials"
            title="Voices of Our Partners"
            description="Genuine feedback from the individuals and organizations who believe in our mission."
            light
          />
        </div>
      </section>

      <section className="container-xl py-16 sm:py-20">
        {loading ? (
          <Spinner label="Loading testimonials..." />
        ) : error ? (
          <div className="mx-auto max-w-md"><ErrorState message={error} /></div>
        ) : testimonials.length === 0 ? (
          <div className="mx-auto max-w-md">
            <EmptyState
              icon={<MessageSquareQuote className="h-10 w-10" />}
              title="No testimonials yet"
              description="Published testimonials will appear here as partners share their experiences."
            />
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2">
            {testimonials.map((t, i) => (
              <Reveal key={t.id} delay={(i % 2) * 100}>
                <TestimonialCard testimonial={t} />
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function TestimonialCard({ testimonial: t }: { testimonial: Testimonial }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <figure
        className="card relative flex h-full cursor-pointer flex-col p-8 transition-shadow duration-300 hover:shadow-xl"
        onClick={() => setOpen(true)}
        role="button"
        tabIndex={0}
        aria-label={`Read full testimonial from ${t.name}`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        {t.is_featured ? (
          <span className="badge absolute right-5 top-5 bg-amber-100 text-amber-700">
            Featured
          </span>
        ) : null}
        <Quote className="h-9 w-9 text-primary-200" />
        <blockquote className="mt-4 line-clamp-5 flex-1 text-sm leading-relaxed text-gray-700">
          {t.message}
        </blockquote>
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600">
          Read More
        </span>
        <figcaption className="mt-5 flex w-full min-w-0 items-center gap-3 border-t border-gray-100 pt-5">
  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full">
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
    <p className="mt-0.5 text-xs text-gray-400">
      {formatDate(t.published_at)}
    </p>
  </div>
</figcaption>
      </figure>
      {open ? <TestimonialDetailModal testimonial={t} onClose={() => setOpen(false)} /> : null}
    </>
  );
}

function TestimonialDetailModal({
  testimonial: t,
  onClose,
}: {
  testimonial: Testimonial;
  onClose: () => void;
}) {
  // Escape key closes + scroll lock
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  // Portal to document.body so card transforms/stacking contexts from the
  // scroll animations can never trap or shrink the modal.
  return createPortal(
    <div
      className="fixed inset-0 z-[90] overflow-y-auto bg-dark-950/80 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Testimonial from ${t.name}`}
    >
      <div className="flex min-h-full items-start justify-center p-3 sm:p-6 lg:p-10">
        <div
          className="mx-auto w-full max-w-4xl animate-fade-up overflow-hidden rounded-none bg-white shadow-2xl sm:rounded-3xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Full-width photo header with close button overlaid */}
          <div className="relative">
            <ContentImage
              src={t.image_url}
              alt={t.name}
              className="aspect-[16/9] w-full sm:aspect-[21/9]"
              fallbackVariant="field"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-dark-950/90 via-dark-950/30 to-transparent" />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white text-dark-900 shadow-xl transition hover:scale-105 hover:bg-gray-100"
              aria-label="Close testimonial"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
              {t.is_featured ? (
                <span className="badge mb-3 bg-amber-400/95 text-amber-950">Featured</span>
              ) : null}
              <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">{t.name}</h2>
              <p className="mt-1 text-sm font-medium text-white/85">
                {[t.position, t.organization].filter(Boolean).join(' · ')}
              </p>
              <p className="mt-0.5 text-xs text-white/60">{formatDate(t.published_at)}</p>
            </div>
          </div>

          {/* Scrollable body: full testimony then video */}
          <div className="max-h-[60vh] overflow-y-auto p-6 sm:p-10">
            <Quote className="h-8 w-8 text-primary-200" />
            <blockquote className="mt-4 whitespace-pre-wrap text-base leading-relaxed text-gray-700 sm:text-lg">
              {t.message}
            </blockquote>
            {t.video_url ? (
              <div className="mt-8 border-t border-gray-100 pt-6">
                <h3 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-widest text-gray-400">
                  <PlayCircle className="h-4 w-4 text-primary-500" />
                  Video Story
                </h3>
                {t.video_description ? (
                  <p className="mt-2 text-sm text-gray-500">{t.video_description}</p>
                ) : null}
                <div className="mt-4">
                  <VideoPlayer url={t.video_url} description={null} />
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
