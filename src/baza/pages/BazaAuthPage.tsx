import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Info, Loader2, Lock, Mail, MessageCircle, Mic, Camera } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useSeo } from '@/hooks/useSeo';
import { useBazaT, LANGUAGES, type BazaLang } from '@/baza/i18n';
import { LanguageSelect } from '@/baza/components/bits';
import { BazaBrand } from '@/baza/components/DashboardShell';
import { useBazaAccount } from '@/baza/useBazaAccount';

function safeNext(raw: string | null): string {
  return raw && raw.startsWith('/baza-agronome/') && !raw.startsWith('//') ? raw : '/baza-agronome/dashboard';
}

export function BazaAuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { t, lang, setLang } = useBazaT();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const asAgronomist = params.get('as') === 'agronomist';
  const [applyAgronomist, setApplyAgronomist] = useState(asAgronomist && mode === 'register');
  const next = safeNext(params.get('next'));
  const { user, account, loading: accountLoading } = useBazaAccount();

  const [form, setForm] = useState({
    email: '',
    password: '',
    full_name: '',
    phone: '',
    location: '',
    preferred_language: lang,
    specialization: '',
    title: '',
    qualifications: '',
    experience_years: 0,
    bio: '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useSeo({
    title: mode === 'login' ? 'Log in | BazaAgronome – Ask an Agronomist' : 'Create a free account | BazaAgronome – Ask an Agronomist',
    description: 'Log in or create a free BazaAgronome account to chat with verified agronomists in Rwanda.',
    path: `/baza-agronome/${mode}`,
    noindex: true,
  });

  if (!accountLoading && user && account) return <Navigate to={next} replace />;

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const email = form.email.trim().toLowerCase();
    if (form.password.length < 8) {
      setError(t('passwordHint'));
      return;
    }
    setBusy(true);
    try {
      if (mode === 'login') {
        const { data, error: err } = await supabase.auth.signInWithPassword({ email, password: form.password });
        if (err || !data.user) {
          setError(t('invalidLogin'));
          return;
        }
        const { data: acc } = await supabase
          .from('baza_accounts')
          .select('is_active, preferred_language')
          .eq('id', data.user.id)
          .maybeSingle();
        if (!acc) {
          setError(t('notBazaAccount'));
          await supabase.auth.signOut();
          return;
        }
        if (!acc.is_active) {
          setError(t('accountInactive'));
          await supabase.auth.signOut();
          return;
        }
        setLang(acc.preferred_language as BazaLang);
        navigate(next, { replace: true });
      } else {
        const { data, error: err } = await supabase.auth.signUp({
          email,
          password: form.password,
          options: {
            data: {
              full_name: form.full_name.trim().slice(0, 120),
              phone: form.phone.trim().slice(0, 40),
              location: form.location.trim().slice(0, 120),
              preferred_language: form.preferred_language,
              ...(applyAgronomist ? { agronomist_apply: 'true' } : {}),
            },
          },
        });
        if (err) {
          setError(/registered|exists/i.test(err.message) ? t('emailTaken') : t('genericError'));
          return;
        }
        if (data.user && data.user.identities && data.user.identities.length === 0) {
          setError(t('emailTaken'));
          return;
        }
        if (applyAgronomist && data.session) {
          // Auth user exists: create the (unverified) agronomist profile for admin approval.
          const { error: rpcErr } = await supabase.rpc('baza_register_agronomist', {
            p_full_name: form.full_name.trim().slice(0, 120),
            p_phone: form.phone.trim() || null,
            p_location: form.location.trim() || null,
            p_title: form.title.trim() || null,
            p_qualifications: form.qualifications.trim() || null,
            p_experience_years: Math.max(0, Math.min(60, Number(form.experience_years) || 0)),
            p_specialization: form.specialization.trim() || 'General Agronomy',
            p_bio: form.bio.trim() || null,
            p_languages: [],
            p_preferred_language: form.preferred_language,
          });
          if (rpcErr) {
            setError(rpcErr.message);
            return;
          }
          setNotice(t('agroPendingApproval'));
          setBusy(false);
          return;
        }
        setLang(form.preferred_language);
        if (data.session) navigate(next, { replace: true });
        else setNotice(t('confirmEmail'));
      }
    } catch {
      setError(t('genericError'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-dark-950 via-primary-900 to-primary-700 p-12 text-white lg:flex lg:flex-col">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-primary-400/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />
        <Link to="/baza-agronome" className="relative">
          <BazaBrand light />
        </Link>
        <div className="relative mt-auto max-w-md">
          <h2 className="font-display text-3xl font-bold leading-tight">{t('heroTitle')}</h2>
          <p className="mt-4 text-sm leading-relaxed text-primary-100">{t('registerSubtitle')}</p>
          <ul className="mt-8 space-y-3 text-sm">
            {[
              { icon: MessageCircle, text: t('step3') },
              { icon: Camera, text: t('attachPhoto') },
              { icon: Mic, text: t('recordVoice') },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
                  <Icon className="h-4 w-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <main className="flex min-h-dvh flex-col bg-surface px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between pt-2">
          <Link to="/baza-agronome" className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-dark-900">
            <ArrowLeft className="h-4 w-4" /> {t('brand')}
          </Link>
          <LanguageSelect />
        </div>

        <div className="mx-auto my-auto w-full max-w-md py-10">
          <div className="lg:hidden">
            <BazaBrand />
          </div>
          <h1 className="mt-6 font-display text-2xl font-bold text-dark-900 sm:text-3xl">
            {mode === 'login' ? t('loginTitle') : t('registerTitle')}
          </h1>
          <p className="mt-2 text-sm text-gray-500">{mode === 'login' ? t('loginSubtitle') : t('registerSubtitle')}</p>

          {asAgronomist || mode === 'login' ? (
            <p className="mt-5 flex gap-2 rounded-xl border border-sky-100 bg-sky-50 px-4 py-3 text-xs leading-relaxed text-sky-800">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              {t('agronomistLoginNote')}
            </p>
          ) : null}

          {user && !account && !accountLoading ? (
            <p className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-800">{t('notBazaAccount')}</p>
          ) : null}

          <form onSubmit={submit} className="mt-6 space-y-4">
            {mode === 'register' ? (
              <>
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3">
                  <input
                    type="checkbox"
                    checked={applyAgronomist}
                    onChange={(e) => setApplyAgronomist(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-gray-300 text-primary-500 focus:ring-primary-400"
                  />
                  <span className="text-sm">
                    <span className="block font-semibold text-dark-900">{t('iAmAgronomist')}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-gray-500">{t('agroApplyNote')}</span>
                  </span>
                </label>
                <label className="block">
                  <span className="label">{t('fullName')}</span>
                  <input className="input" required maxLength={120} autoComplete="name" value={form.full_name} onChange={(e) => set('full_name', e.target.value)} />
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="label">{t('phone')}</span>
                    <input className="input" type="tel" maxLength={40} autoComplete="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
                  </label>
                  <label className="block">
                    <span className="label">{t('preferredLanguage')}</span>
                    <select className="input" value={form.preferred_language} onChange={(e) => set('preferred_language', e.target.value as BazaLang)}>
                      {LANGUAGES.map((l) => (
                        <option key={l.code} value={l.code}>{l.label}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <label className="block">
                  <span className="label">{t('location')}</span>
                  <input className="input" maxLength={120} value={form.location} onChange={(e) => set('location', e.target.value)} placeholder="Musanze, Muhoza" />
                </label>
                {applyAgronomist ? (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block">
                        <span className="label">{t('jobTitle')}</span>
                        <input className="input" maxLength={120} value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="Seed scientist, extension officer…" />
                      </label>
                      <label className="block">
                        <span className="label">{t('experienceYears')}</span>
                        <input className="input" type="number" min={0} max={60} value={form.experience_years} onChange={(e) => set('experience_years', Number(e.target.value) || 0)} />
                      </label>
                    </div>
                    <label className="block">
                      <span className="label">{t('qualifications')}</span>
                      <textarea className="input resize-none" rows={2} maxLength={1000} value={form.qualifications} onChange={(e) => set('qualifications', e.target.value)} placeholder="BSc Agronomy, University of Rwanda…" />
                    </label>
                  </>
                ) : null}
              </>
            ) : null}
            <label className="block">
              <span className="label">{t('email')}</span>
              <span className="relative block">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input className="input !pl-10" type="email" required autoComplete="email" value={form.email} onChange={(e) => set('email', e.target.value)} />
              </span>
            </label>
            <label className="block">
              <span className="label">{t('password')}</span>
              <span className="relative block">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  className="input !pl-10"
                  type="password"
                  required
                  minLength={8}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={form.password}
                  onChange={(e) => set('password', e.target.value)}
                />
              </span>
              {mode === 'register' ? <span className="mt-1 block text-xs text-gray-400">{t('passwordHint')}</span> : null}
            </label>

            {error ? <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p> : null}
            {notice ? <p className="rounded-xl bg-primary-50 px-4 py-3 text-sm text-primary-800">{notice}</p> : null}

            <button type="submit" disabled={busy} className="btn btn-primary w-full">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {mode === 'login' ? t('login') : t('register')}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            {mode === 'login' ? t('noAccount') : t('haveAccount')}{' '}
            <Link
              to={mode === 'login' ? '/baza-agronome/register' : '/baza-agronome/login'}
              className="font-semibold text-primary-600 hover:text-primary-700"
            >
              {mode === 'login' ? t('register') : t('login')}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
