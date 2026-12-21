import { useRef, useState, type FormEvent } from 'react';
import { Camera, CheckCircle2, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useBazaT, LANGUAGES, type BazaLang } from '@/baza/i18n';
import { Avatar } from '@/baza/components/bits';
import { uploadAvatar } from '@/baza/api';
import { SPECIALIZATIONS, type AgronomistProfile, type Availability, type BazaAccount } from '@/baza/types';

export function BazaProfileForm({
  account,
  agronomist,
  onSaved,
}: {
  account: BazaAccount;
  agronomist: AgronomistProfile | null;
  onSaved: () => void;
}) {
  const { t, setLang } = useBazaT();
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({
    full_name: account.full_name,
    phone: account.phone ?? '',
    location: account.location ?? '',
    preferred_language: account.preferred_language,
    avatar_url: account.avatar_url,
    title: agronomist?.title ?? '',
    qualifications: agronomist?.qualifications ?? '',
    experience_years: agronomist?.experience_years ?? 0,
    specialization: agronomist?.specialization ?? SPECIALIZATIONS[0],
    bio: agronomist?.bio ?? '',
    availability: agronomist?.availability ?? ('available' as Availability),
    languages: (agronomist?.languages ?? []).join(', '),
  });
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => {
    setSaved(false);
    setForm((f) => ({ ...f, [k]: v }));
  };

  const onAvatar = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      set('avatar_url', await uploadAvatar(account.id, file));
    } catch (err) {
      setError(err instanceof Error ? err.message : t('genericError'));
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.full_name.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const { error: accErr } = await supabase
        .from('baza_accounts')
        .update({
          full_name: form.full_name.trim(),
          phone: form.phone.trim() || null,
          location: form.location.trim() || null,
          preferred_language: form.preferred_language,
          avatar_url: form.avatar_url,
        })
        .eq('id', account.id);
      if (accErr) throw accErr;

      if (agronomist) {
        const { error: agErr } = await supabase
          .from('agronomist_profiles')
          .update({
            full_name: form.full_name.trim(),
            avatar_url: form.avatar_url,
            location: form.location.trim() || null,
            title: form.title.trim() || null,
            qualifications: form.qualifications.trim() || null,
            experience_years: Math.max(0, Math.min(60, Number(form.experience_years) || 0)),
            specialization: form.specialization,
            bio: form.bio.trim() || null,
            availability: form.availability,
            languages: form.languages.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 10),
          })
          .eq('id', agronomist.id);
        if (agErr) throw agErr;
      }
      setLang(form.preferred_language);
      setSaved(true);
      onSaved();
    } catch {
      setError(t('genericError'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-5">
        <div className="relative">
          <Avatar name={form.full_name || account.email} src={form.avatar_url} size={88} className="ring-4 ring-primary-50" />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full bg-primary-400 text-white shadow-md hover:bg-primary-500"
            aria-label={t('changePhoto')}
          >
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => {
              onAvatar(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>
        <div className="min-w-0">
          <p className="truncate font-display text-lg font-semibold text-dark-900">{form.full_name}</p>
          <p className="truncate text-sm text-gray-500">{account.email}</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t('fullName')}>
          <input className="input" required maxLength={120} value={form.full_name} onChange={(e) => set('full_name', e.target.value)} />
        </Field>
        <Field label={t('phone')}>
          <input className="input" type="tel" maxLength={40} value={form.phone} onChange={(e) => set('phone', e.target.value)} />
        </Field>
        <Field label={t('location')}>
          <input className="input" maxLength={120} value={form.location} onChange={(e) => set('location', e.target.value)} />
        </Field>
        <Field label={t('preferredLanguage')}>
          <select className="input" value={form.preferred_language} onChange={(e) => set('preferred_language', e.target.value as BazaLang)}>
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>{l.label}</option>
            ))}
          </select>
        </Field>
      </div>

      {agronomist ? (
        <div className="grid gap-4 border-t border-gray-100 pt-6 sm:grid-cols-2">
          <Field label={t('jobTitle')}>
            <input className="input" maxLength={120} value={form.title} onChange={(e) => set('title', e.target.value)} />
          </Field>
          <Field label={t('specialization')}>
            <select className="input" value={form.specialization} onChange={(e) => set('specialization', e.target.value)}>
              {SPECIALIZATIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </Field>
          <Field label={t('experienceYears')}>
            <input className="input" type="number" min={0} max={60} value={form.experience_years} onChange={(e) => set('experience_years', Number(e.target.value))} />
          </Field>
          <Field label={t('availability')}>
            <select className="input" value={form.availability} onChange={(e) => set('availability', e.target.value as Availability)}>
              <option value="available">{t('available')}</option>
              <option value="busy">{t('busy')}</option>
              <option value="offline">{t('offline')}</option>
            </select>
          </Field>
          <div className="sm:col-span-2">
            <Field label={t('languagesSpoken')}>
              <input className="input" maxLength={200} value={form.languages} onChange={(e) => set('languages', e.target.value)} />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label={t('qualifications')}>
              <textarea className="input resize-none" rows={3} maxLength={1000} value={form.qualifications} onChange={(e) => set('qualifications', e.target.value)} />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label={t('bio')}>
              <textarea className="input resize-none" rows={4} maxLength={2000} value={form.bio} onChange={(e) => set('bio', e.target.value)} />
            </Field>
          </div>
        </div>
      ) : null}

      {error ? <p className="error-text">{error}</p> : null}
      <div className="flex items-center justify-end gap-3">
        {saved ? (
          <span className="flex items-center gap-1.5 text-sm font-medium text-primary-600 animate-fade-in">
            <CheckCircle2 className="h-4 w-4" /> {t('saved')}
          </span>
        ) : null}
        <button type="submit" disabled={busy || uploading} className="btn btn-primary">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {t('saveChanges')}
        </button>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}
