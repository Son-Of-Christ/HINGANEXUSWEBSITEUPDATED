import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn, formatNumber } from '@/lib/utils';

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
  light = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  light?: boolean;
}) {
  return (
    <div className={cn('max-w-3xl', align === 'center' ? 'mx-auto text-center' : '')}>
      {eyebrow ? (
        <span className={cn('eyebrow', light && 'bg-white/10 text-primary-200')}>
          {eyebrow}
        </span>
      ) : null}
      <h2
        className={cn(
          'mt-4 text-3xl font-bold tracking-tight sm:text-4xl',
          light ? 'text-white' : 'text-dark-900'
        )}
      >
        {title}
      </h2>
      {description ? (
        <p className={cn('mt-4 text-base leading-relaxed sm:text-lg', light ? 'text-gray-200' : 'text-gray-600')}>
          {description}
        </p>
      ) : null}
    </div>
  );
}

export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={cn(
        'transition-all duration-700 ease-out',
        visible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0',
        className
      )}
    >
      {children}
    </div>
  );
}

export function StatCounter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || started.current) return;
      started.current = true;
      const duration = 1600;
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(Math.round(value * eased));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);

  return (
    <span ref={ref} className="tabular-nums">
      {formatNumber(display)}
      {suffix}
    </span>
  );
}

export function GradientArtwork({
  variant,
  className,
  icon,
}: {
  variant: 'greenhouse' | 'livestock' | 'innovation' | 'field' | 'hero';
  className?: string;
  icon?: ReactNode;
}) {
  const themes: Record<string, string> = {
    greenhouse:
      'bg-gradient-to-br from-primary-300 via-primary-500 to-primary-800',
    livestock:
      'bg-gradient-to-br from-[#8FB98A] via-primary-600 to-dark-800',
    innovation:
      'bg-gradient-to-br from-[#3ECFA0] via-primary-600 to-[#0E4A36]',
    field:
      'bg-gradient-to-br from-primary-200 via-primary-400 to-primary-600',
    hero: 'bg-gradient-to-br from-dark-900 via-primary-800 to-primary-500',
  };
  return (
    <div
      className={cn(
        'relative flex items-center justify-center overflow-hidden',
        themes[variant],
        className
      )}
      role="img"
      aria-label="HINGANEXUS agricultural illustration"
    >
      <svg
        className="absolute inset-0 h-full w-full opacity-25"
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <path d="M0 240 Q100 180 200 230 T400 210 V300 H0 Z" fill="rgba(255,255,255,0.35)" />
        <path d="M0 260 Q120 210 240 255 T400 240 V300 H0 Z" fill="rgba(255,255,255,0.3)" />
        <circle cx="330" cy="60" r="36" fill="rgba(255,255,255,0.35)" />
        <path d="M40 120 Q70 60 100 120 Q70 100 40 120" fill="rgba(255,255,255,0.3)" />
      </svg>
      {icon ? (
        <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-white backdrop-blur-sm">
          {icon}
        </div>
      ) : null}
    </div>
  );
}

// export function ContentImage({
//   src,
//   alt,
//   className,
//   fallbackVariant = 'field',
// }: {
//   src: string | null | undefined;
//   alt: string;
//   className?: string;
//   fallbackVariant?: 'greenhouse' | 'livestock' | 'innovation' | 'field' | 'hero';
// }) {
//   const [failed, setFailed] = useState(false);
//   if (!src || failed) {
//     return <GradientArtwork variant={fallbackVariant} className={className} />;
//   }
//   return (
//     <img
//       src={src}
//       alt={alt}
//       loading="lazy"
//       onError={() => setFailed(true)}
//       className={cn('object-cover', className)}
//     />
//   );
// }
export function ContentImage({
  src,
  alt,
  className,
  fallbackVariant = 'field',
}: {
  src: string | null | undefined;
  alt: string;
  className?: string;
  fallbackVariant?: 'greenhouse' | 'livestock' | 'innovation' | 'field' | 'hero';
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return <GradientArtwork variant={fallbackVariant} className={className} />;
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn('block h-full w-full object-cover', className)}
    />
  );
}