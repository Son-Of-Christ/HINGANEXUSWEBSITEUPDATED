import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useBazaT } from '@/baza/i18n';
import type { Availability } from '@/baza/types';

export function Avatar({
  name,
  src,
  size = 40,
  className,
}: {
  name: string;
  src: string | null | undefined;
  size?: number;
  className?: string;
}) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
  return src ? (
    <img
      src={src}
      alt={name}
      width={size}
      height={size}
      loading="lazy"
      className={cn('shrink-0 rounded-full object-cover', className)}
      style={{ width: size, height: size }}
    />
  ) : (
    <span
      aria-label={name}
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary-300 to-primary-600 font-display font-semibold text-white',
        className
      )}
      style={{ width: size, height: size, fontSize: Math.max(11, size * 0.38) }}
    >
      {initials || '?'}
    </span>
  );
}

export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value.toFixed(1)} / 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          style={{ width: size, height: size }}
          className={i <= Math.round(value) ? 'fill-accent text-accent' : 'fill-gray-200 text-gray-200'}
        />
      ))}
    </span>
  );
}

export function StarInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center gap-1.5" role="radiogroup">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={value === i}
          aria-label={`${i} / 5`}
          onClick={() => onChange(i)}
          className="rounded-md p-1 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
        >
          <Star
            className={cn(
              'h-8 w-8 transition-colors',
              i <= value ? 'fill-accent text-accent' : 'fill-gray-100 text-gray-300'
            )}
          />
        </button>
      ))}
    </div>
  );
}

const AVAILABILITY_STYLES: Record<Availability, string> = {
  available: 'bg-primary-50 text-primary-700',
  busy: 'bg-amber-50 text-amber-700',
  offline: 'bg-gray-100 text-gray-500',
};
const DOT: Record<Availability, string> = {
  available: 'bg-primary-400',
  busy: 'bg-amber-400',
  offline: 'bg-gray-400',
};

export function AvailabilityBadge({ value }: { value: Availability }) {
  const { t } = useBazaT();
  return (
    <span className={cn('badge', AVAILABILITY_STYLES[value])}>
      <span className={cn('h-1.5 w-1.5 rounded-full', DOT[value])} />
      {t(value)}
    </span>
  );
}

export function LanguageSelect({ className, dark = false }: { className?: string; dark?: boolean }) {
  const { lang, setLang, t } = useBazaT();
  return (
    <select
      value={lang}
      onChange={(e) => setLang(e.target.value as typeof lang)}
      aria-label={t('language')}
      className={cn(
        'rounded-lg border px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary-400/40',
        dark ? 'border-white/20 bg-white/10 text-white' : 'border-gray-200 bg-white text-dark-900',
        className
      )}
    >
      <option value="en" className="text-dark-900">English</option>
      <option value="rw" className="text-dark-900">Kinyarwanda</option>
      <option value="fr" className="text-dark-900">Français</option>
      <option value="sw" className="text-dark-900">Kiswahili</option>
    </select>
  );
}

export function formatChatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatChatDay(iso: string, t: (k: 'today' | 'yesterday') => string): string {
  const d = new Date(iso);
  const now = new Date();
  const startOf = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = (startOf(now) - startOf(d)) / 86400000;
  if (diff === 0) return t('today');
  if (diff === 1) return t('yesterday');
  return d.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
}
