import { useMemo, useState } from 'react';
import { BadgeCheck, Briefcase, GraduationCap, Loader2, MapPin, MessageCircle, Search, SlidersHorizontal } from 'lucide-react';
import { useBazaT } from '@/baza/i18n';
import { Avatar, AvailabilityBadge, Stars } from '@/baza/components/bits';
import { SPECIALIZATIONS, type AgronomistProfile } from '@/baza/types';

export function AgronomistCard({
  agronomist: a,
  onChat,
  busy,
}: {
  agronomist: AgronomistProfile;
  onChat?: (a: AgronomistProfile) => void;
  busy?: boolean;
}) {
  const { t } = useBazaT();
  return (
    <article className="group flex flex-col rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-lg">
      <div className="flex items-start gap-4">
        <div className="relative">
          <Avatar name={a.full_name} src={a.avatar_url} size={64} className="ring-4 ring-primary-50" />
          {a.availability === 'available' ? (
            <span className="absolute bottom-0.5 right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-primary-400" />
          ) : null}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="flex items-center gap-1.5 font-display text-base font-semibold text-dark-900">
            <span className="truncate">{a.full_name}</span>
            {a.is_verified ? <BadgeCheck className="h-4 w-4 shrink-0 text-primary-500" aria-label={t('verified')} /> : null}
          </h3>
          {a.title ? <p className="truncate text-xs text-gray-500">{a.title}</p> : null}
          <div className="mt-1.5 flex items-center gap-1.5 text-xs">
            {a.rating_count > 0 ? (
              <>
                <Stars value={Number(a.rating_avg)} size={13} />
                <span className="font-semibold text-dark-900">{Number(a.rating_avg).toFixed(1)}</span>
                <span className="text-gray-400">({t('reviewsCount', { n: a.rating_count })})</span>
              </>
            ) : (
              <span className="badge bg-sky-50 text-sky-700">{t('newAgronomist')}</span>
            )}
          </div>
        </div>
      </div>

      <span className="mt-4 w-fit rounded-lg bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-700">
        {a.specialization}
      </span>

      <ul className="mt-3 space-y-1.5 text-xs text-gray-600">
        {a.qualifications ? (
          <li className="flex gap-2">
            <GraduationCap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gray-400" />
            <span className="line-clamp-2">{a.qualifications}</span>
          </li>
        ) : null}
        <li className="flex gap-2">
          <Briefcase className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gray-400" />
          {t('yearsExp', { n: a.experience_years })}
        </li>
        {a.location ? (
          <li className="flex gap-2">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gray-400" />
            {a.location}
          </li>
        ) : null}
      </ul>

      {a.bio ? <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-gray-500">{a.bio}</p> : null}

      <div className="mt-auto flex items-center justify-between gap-3 pt-5">
        <AvailabilityBadge value={a.availability} />
        {onChat ? (
          <button onClick={() => onChat(a)} disabled={busy} className="btn btn-primary !px-4 !py-2 text-sm">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageCircle className="h-4 w-4" />}
            {t('chat')}
          </button>
        ) : null}
      </div>
    </article>
  );
}

export function AgronomistDirectory({
  agronomists,
  loading,
  onChat,
  busyId,
}: {
  agronomists: AgronomistProfile[];
  loading: boolean;
  onChat: (a: AgronomistProfile) => void;
  busyId: string | null;
}) {
  const { t } = useBazaT();
  const [q, setQ] = useState('');
  const [spec, setSpec] = useState('');
  const [loc, setLoc] = useState('');
  const [minExp, setMinExp] = useState(0);
  const [minRating, setMinRating] = useState(0);

  const locations = useMemo(
    () => [...new Set(agronomists.map((a) => a.location?.trim()).filter((l): l is string => Boolean(l)))].sort(),
    [agronomists]
  );

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return agronomists.filter((a) => {
      if (spec && a.specialization !== spec) return false;
      if (loc && a.location?.trim() !== loc) return false;
      if (a.experience_years < minExp) return false;
      if (minRating && Number(a.rating_avg) < minRating) return false;
      if (!needle) return true;
      return [a.full_name, a.title, a.specialization, a.qualifications, a.bio, a.location]
        .filter(Boolean)
        .some((f) => (f as string).toLowerCase().includes(needle));
    });
  }, [agronomists, q, spec, loc, minExp, minRating]);

  const selectCls =
    'rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-dark-900 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-400/30';

  return (
    <div>
      <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('search')}
            className="input !pl-10"
            aria-label={t('search')}
          />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
          <select value={spec} onChange={(e) => setSpec(e.target.value)} className={selectCls} aria-label={t('specialization')}>
            <option value="">{t('allSpecializations')}</option>
            {SPECIALIZATIONS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select value={loc} onChange={(e) => setLoc(e.target.value)} className={selectCls} aria-label={t('location')}>
            <option value="">{t('allLocations')}</option>
            {locations.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
          <select value={minExp} onChange={(e) => setMinExp(Number(e.target.value))} className={selectCls} aria-label={t('minExperience')}>
            <option value={0}>{t('minExperience')}: {t('any')}</option>
            {[1, 3, 5, 10].map((n) => (
              <option key={n} value={n}>{t('yearsPlus', { n })}</option>
            ))}
          </select>
          <select value={minRating} onChange={(e) => setMinRating(Number(e.target.value))} className={selectCls} aria-label={t('minRating')}>
            <option value={0}>{t('minRating')}: {t('any')}</option>
            {[3, 4, 4.5].map((n) => (
              <option key={n} value={n}>{t('starsPlus', { n })}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-7 w-7 animate-spin text-primary-400" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-gray-200 bg-white p-10 text-center">
          <SlidersHorizontal className="h-8 w-8 text-gray-300" />
          <p className="mt-3 text-sm text-gray-500">{t('noAgronomists')}</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((a) => (
            <AgronomistCard key={a.id} agronomist={a} onChat={onChat} busy={busyId === a.id} />
          ))}
        </div>
      )}
    </div>
  );
}
