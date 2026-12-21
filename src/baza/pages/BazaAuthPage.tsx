// import { useState, type FormEvent } from 'react';
// import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
// import { ArrowLeft, Info, Loader2, Lock, Mail, MessageCircle, Mic, Camera } from 'lucide-react';
// import { supabase } from '@/lib/supabase';
// import { useSeo } from '@/hooks/useSeo';
// import { useBazaT, LANGUAGES, type BazaLang } from '@/baza/i18n';
// import { LanguageSelect } from '@/baza/components/bits';
// import { useBazaAccount } from '@/baza/useBazaAccount';
// import {
//   Leaf,
//   Sprout,
//   MessageSquare,
//   Video,
//   Users,
// } from 'lucide-react';

// function safeNext(raw: string | null): string {
//   return raw && raw.startsWith('/baza-agronome/') && !raw.startsWith('//')
//     ? raw
//     : '/baza-agronome/dashboard';
// }

// const fallingElements = [
//   { id: 1, type: "leaf", plant: "banana", x: "5%", delay: "0s", duration: "19s", size: 58 },
//   { id: 2, type: "icon", icon: MessageCircle, x: "17%", delay: "-5s", duration: "17s", size: 29 },
//   { id: 3, type: "leaf", plant: "coffee", x: "29%", delay: "-9s", duration: "22s", size: 42 },
  
//   { id: 5, type: "leaf", plant: "cassava", x: "53%", delay: "-13s", duration: "21s", size: 53 },
 
//   { id: 7, type: "leaf", plant: "mango", x: "77%", delay: "-2s", duration: "23s", size: 46 },
//   { id: 8, type: "icon", icon: Video, x: "89%", delay: "-11s", duration: "18s", size: 31 },
//   { id: 9, type: "leaf", plant: "maize", x: "12%", delay: "-15s", duration: "24s", size: 45 },

//   { id: 11, type: "leaf", plant: "avocado", x: "59%", delay: "-17s", duration: "22s", size: 48 },
//   { id: 12, type: "icon", icon: Users, x: "82%", delay: "-6s", duration: "21s", size: 30 },
//   { id: 13, type: "leaf", plant: "bean", x: "94%", delay: "-19s", duration: "20s", size: 39 },

//   { id: 15, type: "leaf", plant: "coffee", x: "70%", delay: "-14s", duration: "19s", size: 37 },
//   { id: 16, type: "icon", icon: Camera, x: "47%", delay: "-18s", duration: "22s", size: 28 },
//   { id: 17, type: "leaf", plant: "banana", x: "38%", delay: "-22s", duration: "24s", size: 51 },
//   { id: 18, type: "icon", icon: MessageSquare, x: "74%", delay: "-24s", duration: "20s", size: 29 },
//   { id: 19, type: "leaf", plant: "cassava", x: "3%", delay: "-25s", duration: "22s", size: 42 },
//   { id: 20, type: "icon", icon: Sprout, x: "94%", delay: "-27s", duration: "23s", size: 30 },
// ];
// function BotanicalLeaf({ plant }: { plant: string }) {
//   const shapes: Record<string, string> = {
//     banana: "M5 53 C24 5 72 2 96 12 C75 36 42 55 5 53Z",
//     coffee: "M50 5 C82 17 92 49 50 92 C8 49 18 17 50 5Z",
//     cassava: "M50 88 C44 62 17 35 8 12 C29 20 44 34 50 48 C56 34 71 20 92 12 C83 35 56 62 50 88Z",
//     mango: "M50 4 C74 25 72 58 50 94 C28 58 26 25 50 4Z",
//     maize: "M50 3 C67 28 65 65 50 97 C35 65 33 28 50 3Z",
//     avocado: "M50 4 C83 19 85 55 50 94 C15 55 17 19 50 4Z",
//     bean: "M50 88 C40 58 18 35 7 25 C31 19 45 36 50 49 C55 36 69 19 93 25 C82 35 60 58 50 88Z",
//   };

//   return (
//     <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
//       <path
//         d={shapes[plant] || shapes.coffee}
//         fill="#a3d977"
//         stroke="#d5f4ad"
//         strokeWidth="2"
//         strokeLinejoin="round"
//       />
//       <path
//         d="M50 88 Q50 48 50 8 M50 48 L28 29 M50 48 L72 29 M50 65 L34 51 M50 65 L66 51"
//         fill="none"
//         stroke="#477f36"
//         strokeWidth="2"
//         strokeLinecap="round"
//         opacity=".8"
//       />
//     </svg>
//   );
// }
// function FallingEcosystem() {
//   return (
//     <div className="pointer-events-none absolute inset-0 z-40 overflow-hidden" aria-hidden="true">
//       {fallingElements.map((item) => {
//         const Icon = item.type === "icon" ? item.icon : null;

//         return (
//           <div
//             key={item.id}
//             className="baza-falling-element absolute top-0 flex items-center justify-center"
//             style={{
//               left: item.x,
//               width: item.size,
//               height: item.size,
//               animationDelay: item.delay,
//               animationDuration: item.duration,
//             }}
//           >
//             {item.type === "leaf" ? (
//   <BotanicalLeaf plant={item.plant!} />
// ) : Icon ? (
//   <div className="flex items-center justify-center rounded-xl border border-white/50 bg-white/85 p-2 text-primary-800 shadow-md backdrop-blur-sm">
//     <Icon
//       size={item.size - 10}
//       strokeWidth={1.8}
//       className="text-primary-800"
//     />
//   </div>
// ) : null}
//           </div>
//         );
//       })}
//     </div>
//   );
// }


// export function BazaAuthPage({ mode }: { mode: 'login' | 'register' }) {
//   const { t, lang, setLang } = useBazaT();
//   const navigate = useNavigate();
//   const [params] = useSearchParams();
//   const asAgronomist = params.get('as') === 'agronomist';

//   const [applyAgronomist, setApplyAgronomist] = useState(
//     asAgronomist && mode === 'register'
//   );

//   const next = safeNext(params.get('next'));
//   const { user, account, loading: accountLoading } = useBazaAccount();

//   const [form, setForm] = useState({
//     email: '',
//     password: '',
//     full_name: '',
//     phone: '',
//     location: '',
//     preferred_language: lang,
//     specialization: '',
//     title: '',
//     qualifications: '',
//     experience_years: 0,
//     bio: '',
//   });

//   const [busy, setBusy] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [notice, setNotice] = useState<string | null>(null);

//   useSeo({
//     title:
//       mode === 'login'
//         ? 'Log in | BazaAgronome – Ask an Agronomist'
//         : 'Create a free account | BazaAgronome – Ask an Agronomist',
//     description:
//       'Log in or create a free BazaAgronome account to chat with verified agronomists in Rwanda.',
//     path: `/baza-agronome/${mode}`,
//     noindex: true,
//   });

//   if (!accountLoading && user && account) {
//     return <Navigate to={next} replace />;
//   }

//   const set = <K extends keyof typeof form>(
//     k: K,
//     v: (typeof form)[K]
//   ) => setForm((f) => ({ ...f, [k]: v }));

//   const submit = async (e: FormEvent) => {
//     e.preventDefault();
//     setError(null);
//     setNotice(null);

//     const email = form.email.trim().toLowerCase();

//     if (form.password.length < 8) {
//       setError(t('passwordHint'));
//       return;
//     }

//     setBusy(true);

//     try {
//       if (mode === 'login') {
//         const { data, error: err } =
//           await supabase.auth.signInWithPassword({
//             email,
//             password: form.password,
//           });

//         if (err || !data.user) {
//           setError(t('invalidLogin'));
//           return;
//         }

//         const { data: acc } = await supabase
//           .from('baza_accounts')
//           .select('is_active, preferred_language')
//           .eq('id', data.user.id)
//           .maybeSingle();

//         if (!acc) {
//           setError(t('notBazaAccount'));
//           await supabase.auth.signOut();
//           return;
//         }

//         if (!acc.is_active) {
//           setError(t('accountInactive'));
//           await supabase.auth.signOut();
//           return;
//         }

//         setLang(acc.preferred_language as BazaLang);
//         navigate(next, { replace: true });
//       } else {
//         const { data, error: err } = await supabase.auth.signUp({
//           email,
//           password: form.password,
//           options: {
//             data: {
//               full_name: form.full_name.trim().slice(0, 120),
//               phone: form.phone.trim().slice(0, 40),
//               location: form.location.trim().slice(0, 120),
//               preferred_language: form.preferred_language,
//               ...(applyAgronomist
//                 ? { agronomist_apply: 'true' }
//                 : {}),
//             },
//           },
//         });

//         if (err) {
//           setError(
//             /registered|exists/i.test(err.message)
//               ? t('emailTaken')
//               : t('genericError')
//           );
//           return;
//         }

//         if (
//           data.user &&
//           data.user.identities &&
//           data.user.identities.length === 0
//         ) {
//           setError(t('emailTaken'));
//           return;
//         }

//         if (applyAgronomist && data.session) {
//           const { error: rpcErr } = await supabase.rpc(
//             'baza_register_agronomist',
//             {
//               p_full_name: form.full_name.trim().slice(0, 120),
//               p_phone: form.phone.trim() || null,
//               p_location: form.location.trim() || null,
//               p_title: form.title.trim() || null,
//               p_qualifications: form.qualifications.trim() || null,
//               p_experience_years: Math.max(
//                 0,
//                 Math.min(60, Number(form.experience_years) || 0)
//               ),
//               p_specialization:
//                 form.specialization.trim() || 'General Agronomy',
//               p_bio: form.bio.trim() || null,
//               p_languages: [],
//               p_preferred_language: form.preferred_language,
//             }
//           );

//           if (rpcErr) {
//             setError(rpcErr.message);
//             return;
//           }

//           setNotice(t('agroPendingApproval'));
//           setBusy(false);
//           return;
//         }

//         setLang(form.preferred_language);

//         if (data.session) {
//           navigate(next, { replace: true });
//         } else {
//           setNotice(t('confirmEmail'));
//         }
//       }
//     } catch {
//       setError(t('genericError'));
//     } finally {
//       setBusy(false);
//     }
//   };

//   return (
//     <div className="grid min-h-screen lg:grid-cols-2">
  
//       {/* LEFT PANEL */}
// <aside className="relative hidden min-h-screen overflow-hidden bg-white px-3 py-3 lg:flex lg:flex-col">

//         {/* WHITE LOGO AREA - TOP LEFT */}
// <Link
//   to="/baza-agronome"
//   className="relative z-10 flex w-full items-center justify-center rounded-2xl bg-white"
// >
// <FallingEcosystem />
//   <img
  
//     src="/baza-agronome-logo.webp"
//     alt="BazaAgronome - Ask an Agronomist"
//     className="block h-auto w-full max-w-[18rem] object-contain object-left"
//     loading="eager"
//     decoding="async"
//   />
// </Link>

//         {/* GREEN CONTENT AREA */}
//         {/* GREEN CONTENT AREA */}
// <div className="relative mt-4 flex flex-1 flex-col justify-start overflow-hidden rounded-tl-[4rem] rounded-tr-2xl rounded-bl-2xl rounded-br-[7rem] bg-gradient-to-br from-dark-950 via-primary-900 to-primary-700 px-10 pt-12 pb-10 text-white">

//           {/* Decorative background effects */}
//           <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-primary-400/20 blur-3xl" />

//           <div className="absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />

//           {/* HERO CONTENT */}
//           <div className="relative mx-auto w-full max-w-md">

//             <h2 className="font-display text-3xl font-bold leading-tight">
//               {t('heroTitle')}
//             </h2>

//             <p className="mt-4 text-sm leading-relaxed text-primary-100">
//               {t('registerSubtitle')}
//             </p>

//             <ul className="mt-8 space-y-4 text-sm">
//               {[
//                 { icon: MessageCircle, text: t('step3') },
//                 { icon: Camera, text: t('attachPhoto') },
//                 { icon: Mic, text: t('recordVoice') },
//               ].map(({ icon: Icon, text }) => (
//                 <li key={text} className="flex items-center gap-3">
//                   <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10">
//                     <Icon className="h-4 w-4" />
//                   </span>
//                   {text}
//                 </li>
//               ))}
//             </ul>

//           </div>
//         </div>
//       </aside>

//       {/* RIGHT PANEL */}
//      <main
//   className="flex min-h-dvh flex-col px-5 py-6 sm:px-10"
//   style={{ backgroundColor: '#F4F9F1' }}
// >
//         <div className="flex items-center justify-between pt-2">
//           <Link
//             to="/baza-agronome"
//             className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-dark-900"
//           >
//             <ArrowLeft className="h-4 w-4" />
//             {t('brand')}
//           </Link>

//           <LanguageSelect />
//         </div>

//         <div className="mx-auto my-auto w-full max-w-md py-10">

//           {/* MOBILE LOGO */}
//           <div className="rounded-2xl bg-white p-3 lg:hidden">
//             <img
//               src="/baza-agronome-logo.webp"
//               alt="BazaAgronome - Ask an Agronomist"
//               className="mx-auto block h-auto w-full max-w-[20rem] object-contain"
//               loading="eager"
//               decoding="async"
//             />
//           </div>

//           <h1 className="mt-6 font-display text-2xl font-bold text-dark-900 sm:text-3xl">
//             {mode === 'login' ? t('loginTitle') : t('registerTitle')}
//           </h1>

//           <p className="mt-2 text-sm text-gray-500">
//             {mode === 'login'
//               ? t('loginSubtitle')
//               : t('registerSubtitle')}
//           </p>

//           {asAgronomist || mode === 'login' ? (
//             <p className="mt-5 flex gap-2 rounded-xl border border-sky-100 bg-sky-50 px-4 py-3 text-xs leading-relaxed text-sky-800">
//               <Info className="mt-0.5 h-4 w-4 shrink-0" />
//               {t('agronomistLoginNote')}
//             </p>
//           ) : null}

//           {user && !account && !accountLoading ? (
//             <p className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-800">
//               {t('notBazaAccount')}
//             </p>
//           ) : null}

//           <form onSubmit={submit} className="mt-6 space-y-4">

//             {mode === 'register' ? (
//               <>
//                 <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3">
//                   <input
//                     type="checkbox"
//                     checked={applyAgronomist}
//                     onChange={(e) =>
//                       setApplyAgronomist(e.target.checked)
//                     }
//                     className="mt-0.5 h-4 w-4 rounded border-gray-300 text-primary-500 focus:ring-primary-400"
//                   />

//                   <span className="text-sm">
//                     <span className="block font-semibold text-dark-900">
//                       {t('iAmAgronomist')}
//                     </span>

//                     <span className="mt-0.5 block text-xs leading-relaxed text-gray-500">
//                       {t('agroApplyNote')}
//                     </span>
//                   </span>
//                 </label>

//                 <label className="block">
//                   <span className="label">{t('fullName')}</span>
//                   <input
//                     className="input"
//                     required
//                     maxLength={120}
//                     autoComplete="name"
//                     value={form.full_name}
//                     onChange={(e) => set('full_name', e.target.value)}
//                   />
//                 </label>

//                 <div className="grid gap-4 sm:grid-cols-2">
//                   <label className="block">
//                     <span className="label">{t('phone')}</span>
//                     <input
//                       className="input"
//                       type="tel"
//                       maxLength={40}
//                       autoComplete="tel"
//                       value={form.phone}
//                       onChange={(e) => set('phone', e.target.value)}
//                     />
//                   </label>

//                   <label className="block">
//                     <span className="label">{t('preferredLanguage')}</span>
//                     <select
//                       className="input"
//                       value={form.preferred_language}
//                       onChange={(e) =>
//                         set(
//                           'preferred_language',
//                           e.target.value as BazaLang
//                         )
//                       }
//                     >
//                       {LANGUAGES.map((l) => (
//                         <option key={l.code} value={l.code}>
//                           {l.label}
//                         </option>
//                       ))}
//                     </select>
//                   </label>
//                 </div>

//                 <label className="block">
//                   <span className="label">{t('location')}</span>
//                   <input
//                     className="input"
//                     maxLength={120}
//                     value={form.location}
//                     onChange={(e) => set('location', e.target.value)}
//                     placeholder="Musanze, Muhoza"
//                   />
//                 </label>

//                 {applyAgronomist ? (
//                   <>
//                     <div className="grid gap-4 sm:grid-cols-2">
//                       <label className="block">
//                         <span className="label">{t('jobTitle')}</span>
//                         <input
//                           className="input"
//                           maxLength={120}
//                           value={form.title}
//                           onChange={(e) => set('title', e.target.value)}
//                           placeholder="Seed scientist, extension officer…"
//                         />
//                       </label>

//                       <label className="block">
//                         <span className="label">{t('experienceYears')}</span>
//                         <input
//                           className="input"
//                           type="number"
//                           min={0}
//                           max={60}
//                           value={form.experience_years}
//                           onChange={(e) =>
//                             set(
//                               'experience_years',
//                               Number(e.target.value) || 0
//                             )
//                           }
//                         />
//                       </label>
//                     </div>

//                     <label className="block">
//                       <span className="label">{t('qualifications')}</span>
//                       <textarea
//                         className="input resize-none"
//                         rows={2}
//                         maxLength={1000}
//                         value={form.qualifications}
//                         onChange={(e) =>
//                           set('qualifications', e.target.value)
//                         }
//                         placeholder="BSc Agronomy, University of Rwanda…"
//                       />
//                     </label>
//                   </>
//                 ) : null}
//               </>
//             ) : null}

//             <label className="block">
//               <span className="label">{t('email')}</span>
//               <span className="relative block">
//                 <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
//                 <input
//                   className="input !pl-10"
//                   type="email"
//                   required
//                   autoComplete="email"
//                   value={form.email}
//                   onChange={(e) => set('email', e.target.value)}
//                 />
//               </span>
//             </label>

//             <label className="block">
//               <span className="label">{t('password')}</span>
//               <span className="relative block">
//                 <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
//                 <input
//                   className="input !pl-10"
//                   type="password"
//                   required
//                   minLength={8}
//                   autoComplete={
//                     mode === 'login'
//                       ? 'current-password'
//                       : 'new-password'
//                   }
//                   value={form.password}
//                   onChange={(e) => set('password', e.target.value)}
//                 />
//               </span>

//               {mode === 'register' ? (
//                 <span className="mt-1 block text-xs text-gray-400">
//                   {t('passwordHint')}
//                 </span>
//               ) : null}
//             </label>

//             {error ? (
//               <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
//                 {error}
//               </p>
//             ) : null}

//             {notice ? (
//               <p className="rounded-xl bg-primary-50 px-4 py-3 text-sm text-primary-800">
//                 {notice}
//               </p>
//             ) : null}

//             <button
//               type="submit"
//               disabled={busy}
//               className="btn btn-primary w-full"
//             >
//               {busy ? (
//                 <Loader2 className="h-4 w-4 animate-spin" />
//               ) : null}

//               {mode === 'login' ? t('login') : t('register')}
//             </button>
//           </form>

//           <p className="mt-6 text-center text-sm text-gray-500">
//             {mode === 'login' ? t('noAccount') : t('haveAccount')}{' '}

//             <Link
//               to={
//                 mode === 'login'
//                   ? '/baza-agronome/register'
//                   : '/baza-agronome/login'
//               }
//               className="font-semibold text-primary-600 hover:text-primary-700"
//             >
//               {mode === 'login' ? t('register') : t('login')}
//             </Link>
//           </p>
//         </div>
//       </main>
//     </div>
//   );
// }
import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Info,
  Loader2,
  Lock,
  Mail,
  MessageCircle,
  Mic,
  Camera,
  Sprout,
  MessageSquare,
  Video,
  Users,
} from 'lucide-react';

import { supabase } from '@/lib/supabase';
import { useSeo } from '@/hooks/useSeo';
import { useBazaT, LANGUAGES, type BazaLang } from '@/baza/i18n';
import { LanguageSelect } from '@/baza/components/bits';
import { useBazaAccount } from '@/baza/useBazaAccount';

function safeNext(raw: string | null): string {
  return raw && raw.startsWith('/baza-agronome/') && !raw.startsWith('//')
    ? raw
    : '/baza-agronome/dashboard';
}

type AgronomistProfileInput = {
  full_name?: unknown;
  phone?: unknown;
  location?: unknown;
  title?: unknown;
  qualifications?: unknown;
  experience_years?: unknown;
  specialization?: unknown;
  bio?: unknown;
  preferred_language?: unknown;
};

function stringValue(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function numberValue(value: unknown): number {
  const valueAsNumber = Number(value);

  if (!Number.isFinite(valueAsNumber)) {
    return 0;
  }

  return Math.max(0, Math.min(60, valueAsNumber));
}

function languageValue(value: unknown): BazaLang {
  if (value === 'rw' || value === 'fr' || value === 'sw') {
    return value;
  }

  return 'en';
}

/**
 * Used both immediately after signup and after email-confirmed users
 * log in for the first time.
 */
async function registerAgronomistProfile(source: AgronomistProfileInput) {
  return supabase.rpc('baza_register_agronomist', {
    p_full_name: stringValue(source.full_name).slice(0, 120),
    p_phone: stringValue(source.phone) || null,
    p_location: stringValue(source.location) || null,
    p_title: stringValue(source.title) || null,
    p_qualifications: stringValue(source.qualifications) || null,
    p_experience_years: numberValue(source.experience_years),
    p_specialization:
      stringValue(source.specialization) || 'General Agronomy',
    p_bio: stringValue(source.bio) || null,
    p_languages: [] as string[],
    p_preferred_language: languageValue(source.preferred_language),
  });
}

const fallingElements = [
  { id: 1, type: 'leaf', plant: 'banana', x: '5%', delay: '0s', duration: '19s', size: 58 },
  { id: 2, type: 'icon', icon: MessageCircle, x: '17%', delay: '-5s', duration: '17s', size: 29 },
  { id: 3, type: 'leaf', plant: 'coffee', x: '29%', delay: '-9s', duration: '22s', size: 42 },
  { id: 5, type: 'leaf', plant: 'cassava', x: '53%', delay: '-13s', duration: '21s', size: 53 },
  { id: 7, type: 'leaf', plant: 'mango', x: '77%', delay: '-2s', duration: '23s', size: 46 },
  { id: 8, type: 'icon', icon: Video, x: '89%', delay: '-11s', duration: '18s', size: 31 },
  { id: 9, type: 'leaf', plant: 'maize', x: '12%', delay: '-15s', duration: '24s', size: 45 },
  { id: 11, type: 'leaf', plant: 'avocado', x: '59%', delay: '-17s', duration: '22s', size: 48 },
  { id: 12, type: 'icon', icon: Users, x: '82%', delay: '-6s', duration: '21s', size: 30 },
  { id: 13, type: 'leaf', plant: 'bean', x: '94%', delay: '-19s', duration: '20s', size: 39 },
  { id: 15, type: 'leaf', plant: 'coffee', x: '70%', delay: '-14s', duration: '19s', size: 37 },
  { id: 16, type: 'icon', icon: Camera, x: '47%', delay: '-18s', duration: '22s', size: 28 },
  { id: 17, type: 'leaf', plant: 'banana', x: '38%', delay: '-22s', duration: '24s', size: 51 },
  { id: 18, type: 'icon', icon: MessageSquare, x: '74%', delay: '-24s', duration: '20s', size: 29 },
  { id: 19, type: 'leaf', plant: 'cassava', x: '3%', delay: '-25s', duration: '22s', size: 42 },
  { id: 20, type: 'icon', icon: Sprout, x: '94%', delay: '-27s', duration: '23s', size: 30 },
];

function BotanicalLeaf({ plant }: { plant: string }) {
  const shapes: Record<string, string> = {
    banana: 'M5 53 C24 5 72 2 96 12 C75 36 42 55 5 53Z',
    coffee: 'M50 5 C82 17 92 49 50 92 C8 49 18 17 50 5Z',
    cassava:
      'M50 88 C44 62 17 35 8 12 C29 20 44 34 50 48 C56 34 71 20 92 12 C83 35 56 62 50 88Z',
    mango: 'M50 4 C74 25 72 58 50 94 C28 58 26 25 50 4Z',
    maize: 'M50 3 C67 28 65 65 50 97 C35 65 33 28 50 3Z',
    avocado: 'M50 4 C83 19 85 55 50 94 C15 55 17 19 50 4Z',
    bean:
      'M50 88 C40 58 18 35 7 25 C31 19 45 36 50 49 C55 36 69 19 93 25 C82 35 60 58 50 88Z',
  };

  return (
    <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
      <path
        d={shapes[plant] || shapes.coffee}
        fill="#a3d977"
        stroke="#d5f4ad"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M50 88 Q50 48 50 8 M50 48 L28 29 M50 48 L72 29 M50 65 L34 51 M50 65 L66 51"
        fill="none"
        stroke="#477f36"
        strokeWidth="2"
        strokeLinecap="round"
        opacity=".8"
      />
    </svg>
  );
}

function FallingEcosystem() {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-40 overflow-hidden"
      aria-hidden="true"
    >
      {fallingElements.map((item) => {
        const Icon = item.type === 'icon' ? item.icon : null;

        return (
          <div
            key={item.id}
            className="baza-falling-element absolute top-0 flex items-center justify-center"
            style={{
              left: item.x,
              width: item.size,
              height: item.size,
              animationDelay: item.delay,
              animationDuration: item.duration,
            }}
          >
            {item.type === 'leaf' ? (
              <BotanicalLeaf plant={item.plant!} />
            ) : Icon ? (
              <div className="flex items-center justify-center rounded-xl border border-white/50 bg-white/85 p-2 text-primary-800 shadow-md backdrop-blur-sm">
                <Icon
                  size={item.size - 10}
                  strokeWidth={1.8}
                  className="text-primary-800"
                />
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export function BazaAuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { t, lang, setLang } = useBazaT();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const asAgronomist = params.get('as') === 'agronomist';

  const [applyAgronomist, setApplyAgronomist] = useState(
    asAgronomist && mode === 'register'
  );

  const [holdAuthRedirect, setHoldAuthRedirect] = useState(false);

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
    title:
      mode === 'login'
        ? 'Log in | BazaAgronome – Ask an Agronomist'
        : applyAgronomist
          ? 'Apply to Join the Agronomist Panel | BazaAgronome'
          : 'Create a free account | BazaAgronome – Ask an Agronomist',
    description: applyAgronomist
      ? 'Apply to join the BazaAgronome professional agronomist panel.'
      : 'Log in or create a free BazaAgronome account to chat with verified agronomists in Rwanda.',
    path: `/baza-agronome/${mode}`,
    noindex: true,
  });

  if (!accountLoading && user && account && !holdAuthRedirect) {
    return <Navigate to={next} replace />;
  }

  const set = <K extends keyof typeof form>(
    k: K,
    v: (typeof form)[K]
  ) => setForm((f) => ({ ...f, [k]: v }));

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
        // Temporarily stop the automatic dashboard redirect while we check
        // whether this user has an agronomist application to submit.
        setHoldAuthRedirect(true);

        const { data, error: err } =
          await supabase.auth.signInWithPassword({
            email,
            password: form.password,
          });

        if (err || !data.user) {
          setHoldAuthRedirect(false);
          setError(t('invalidLogin'));
          return;
        }

        const { data: acc } = await supabase
          .from('baza_accounts')
          .select('is_active, preferred_language')
          .eq('id', data.user.id)
          .maybeSingle();

        if (!acc) {
          await supabase.auth.signOut();
          setHoldAuthRedirect(false);
          setError(t('notBazaAccount'));
          return;
        }

        if (!acc.is_active) {
          await supabase.auth.signOut();
          setHoldAuthRedirect(false);
          setError(t('accountInactive'));
          return;
        }

        setLang(acc.preferred_language as BazaLang);

        const metadata = data.user.user_metadata ?? {};

        const hasUnsubmittedAgronomistApplication =
          metadata.agronomist_apply === 'true' &&
          metadata.agronomist_application_submitted !== true;

        if (hasUnsubmittedAgronomistApplication) {
          const { error: rpcErr } = await registerAgronomistProfile({
            full_name: metadata.full_name,
            phone: metadata.phone,
            location: metadata.location,
            title: metadata.agronomist_title,
            qualifications: metadata.agronomist_qualifications,
            experience_years: metadata.agronomist_experience_years,
            specialization: metadata.agronomist_specialization,
            bio: metadata.agronomist_bio,
            preferred_language: metadata.preferred_language,
          });

          if (rpcErr) {
            await supabase.auth.signOut();
            setHoldAuthRedirect(false);
            setError(rpcErr.message || t('genericError'));
            return;
          }

          const { error: metadataErr } = await supabase.auth.updateUser({
            data: {
              agronomist_application_submitted: true,
            },
          });

          if (metadataErr) {
            await supabase.auth.signOut();
            setHoldAuthRedirect(false);
            setError(t('genericError'));
            return;
          }

          await supabase.auth.signOut();

          setHoldAuthRedirect(false);
          setNotice(t('agronomistPaymentInstructions'));
          return;
        }

        setHoldAuthRedirect(false);
        navigate(next, { replace: true });
      } else {
        setHoldAuthRedirect(applyAgronomist);

        const { data, error: err } = await supabase.auth.signUp({
          email,
          password: form.password,
          options: {
            data: {
              full_name: form.full_name.trim().slice(0, 120),
              phone: form.phone.trim().slice(0, 40),
              location: form.location.trim().slice(0, 120),
              preferred_language: form.preferred_language,

              ...(applyAgronomist
                ? {
                    agronomist_apply: 'true',
                    agronomist_application_submitted: false,
                    agronomist_title: form.title.trim(),
                    agronomist_qualifications: form.qualifications.trim(),
                    agronomist_experience_years: Math.max(
                      0,
                      Math.min(60, Number(form.experience_years) || 0)
                    ),
                    agronomist_specialization:
                      form.specialization.trim() || 'General Agronomy',
                    agronomist_bio: form.bio.trim(),
                  }
                : {}),
            },
          },
        });

        if (err) {
          setHoldAuthRedirect(false);

          setError(
            /registered|exists/i.test(err.message)
              ? t('emailTaken')
              : t('genericError')
          );
          return;
        }

        if (
          data.user &&
          data.user.identities &&
          data.user.identities.length === 0
        ) {
          setHoldAuthRedirect(false);
          setError(t('emailTaken'));
          return;
        }

        setLang(form.preferred_language);

        if (applyAgronomist) {
          if (data.session) {
            // Email confirmation is disabled, so the user already has
            // a session and we can submit the profile immediately.
            const { error: rpcErr } = await registerAgronomistProfile({
              full_name: form.full_name,
              phone: form.phone,
              location: form.location,
              title: form.title,
              qualifications: form.qualifications,
              experience_years: form.experience_years,
              specialization: form.specialization,
              bio: form.bio,
              preferred_language: form.preferred_language,
            });

            if (rpcErr) {
              await supabase.auth.signOut();
              setHoldAuthRedirect(false);
              setError(rpcErr.message || t('genericError'));
              return;
            }

            const { error: metadataErr } = await supabase.auth.updateUser({
              data: {
                agronomist_application_submitted: true,
              },
            });

            if (metadataErr) {
              await supabase.auth.signOut();
              setHoldAuthRedirect(false);
              setError(t('genericError'));
              return;
            }

            await supabase.auth.signOut();

            setHoldAuthRedirect(false);
            setNotice(t('agronomistPaymentInstructions'));
            return;
          }

          // Email confirmation is required. The agronomist information
          // has been saved in auth metadata and will be submitted after
          // the applicant confirms their email and logs in.
          setHoldAuthRedirect(false);
          setNotice(t('agronomistEmailConfirmPaymentInstructions'));
          return;
        }

        setHoldAuthRedirect(false);

        if (data.session) {
          navigate(next, { replace: true });
        } else {
          setNotice(t('confirmEmail'));
        }
      }
    } catch {
      setHoldAuthRedirect(false);
      setError(t('genericError'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">

      {/* LEFT PANEL */}
      <aside className="relative hidden min-h-screen overflow-hidden bg-white px-3 py-3 lg:flex lg:flex-col">

        {/* WHITE LOGO AREA - TOP LEFT */}
        <Link
          to="/baza-agronome"
          className="relative z-10 flex w-full items-center justify-center rounded-2xl bg-white"
        >
          <FallingEcosystem />

          <img
            src="/baza-agronome-logo.webp"
            alt="BazaAgronome - Ask an Agronomist"
            className="block h-auto w-full max-w-[18rem] object-contain object-left"
            loading="eager"
            decoding="async"
          />
        </Link>

        {/* GREEN CONTENT AREA */}
        <div className="relative mt-4 flex flex-1 flex-col justify-start overflow-hidden rounded-tl-[4rem] rounded-tr-2xl rounded-bl-2xl rounded-br-[7rem] bg-gradient-to-br from-dark-950 via-primary-900 to-primary-700 px-10 pt-12 pb-10 text-white">

          {/* Decorative background effects */}
          <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-primary-400/20 blur-3xl" />

          <div className="absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />

          {/* HERO CONTENT */}
          <div className="relative mx-auto w-full max-w-md">

            <h2 className="font-display text-3xl font-bold leading-tight">
              {t('heroTitle')}
            </h2>

            <p className="mt-4 text-sm leading-relaxed text-primary-100">
              {applyAgronomist
                ? t('agronomistRegisterSubtitle')
                : t('registerSubtitle')}
            </p>

            <ul className="mt-8 space-y-4 text-sm">
              {[
                { icon: MessageCircle, text: t('step3') },
                { icon: Camera, text: t('attachPhoto') },
                { icon: Mic, text: t('recordVoice') },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10">
                    <Icon className="h-4 w-4" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>

          </div>
        </div>
      </aside>

      {/* RIGHT PANEL */}
      <main
        className="flex min-h-dvh flex-col px-5 py-6 sm:px-10"
        style={{ backgroundColor: '#F4F9F1' }}
      >
        <div className="flex items-center justify-between pt-2">
          <Link
            to="/baza-agronome"
            className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-dark-900"
          >
            <ArrowLeft className="h-4 w-4" />
            {t('brand')}
          </Link>

          <LanguageSelect />
        </div>

        <div className="mx-auto my-auto w-full max-w-md py-10">

          {/* MOBILE LOGO */}
          <div className="rounded-2xl bg-white p-3 lg:hidden">
            <img
              src="/baza-agronome-logo.webp"
              alt="BazaAgronome - Ask an Agronomist"
              className="mx-auto block h-auto w-full max-w-[20rem] object-contain"
              loading="eager"
              decoding="async"
            />
          </div>

          {/* CONDITIONAL REGISTRATION HEADING */}
          <h1 className="mt-6 font-display text-2xl font-bold text-dark-900 sm:text-3xl">
            {mode === 'login'
              ? t('loginTitle')
              : applyAgronomist
                ? t('agronomistRegisterTitle')
                : t('registerTitle')}
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            {mode === 'login'
              ? t('loginSubtitle')
              : applyAgronomist
                ? t('agronomistRegisterSubtitle')
                : t('registerSubtitle')}
          </p>

          {asAgronomist || mode === 'login' ? (
            <p className="mt-5 flex gap-2 rounded-xl border border-sky-100 bg-sky-50 px-4 py-3 text-xs leading-relaxed text-sky-800">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              {t('agronomistLoginNote')}
            </p>
          ) : null}

          {user && !account && !accountLoading ? (
            <p className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-800">
              {t('notBazaAccount')}
            </p>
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
                    <span className="block font-semibold text-dark-900">
                      {t('iAmAgronomist')}
                    </span>

                    <span className="mt-0.5 block text-xs leading-relaxed text-gray-500">
                      {t('agroApplyNote')}
                    </span>
                  </span>
                </label>

                <label className="block">
                  <span className="label">{t('fullName')}</span>
                  <input
                    className="input"
                    required
                    maxLength={120}
                    autoComplete="name"
                    value={form.full_name}
                    onChange={(e) => set('full_name', e.target.value)}
                  />
                </label>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="label">{t('phone')}</span>
                    <input
                      className="input"
                      type="tel"
                      maxLength={40}
                      autoComplete="tel"
                      value={form.phone}
                      onChange={(e) => set('phone', e.target.value)}
                    />
                  </label>

                  <label className="block">
                    <span className="label">{t('preferredLanguage')}</span>
                    <select
                      className="input"
                      value={form.preferred_language}
                      onChange={(e) =>
                        set(
                          'preferred_language',
                          e.target.value as BazaLang
                        )
                      }
                    >
                      {LANGUAGES.map((l) => (
                        <option key={l.code} value={l.code}>
                          {l.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="block">
                  <span className="label">{t('location')}</span>
                  <input
                    className="input"
                    maxLength={120}
                    value={form.location}
                    onChange={(e) => set('location', e.target.value)}
                    placeholder="Musanze, Muhoza"
                  />
                </label>

                {applyAgronomist ? (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block">
                        <span className="label">{t('jobTitle')}</span>
                        <input
                          className="input"
                          maxLength={120}
                          value={form.title}
                          onChange={(e) => set('title', e.target.value)}
                          placeholder="Seed scientist, extension officer…"
                        />
                      </label>

                      <label className="block">
                        <span className="label">{t('experienceYears')}</span>
                        <input
                          className="input"
                          type="number"
                          min={0}
                          max={60}
                          value={form.experience_years}
                          onChange={(e) =>
                            set(
                              'experience_years',
                              Number(e.target.value) || 0
                            )
                          }
                        />
                      </label>
                    </div>

                    <label className="block">
                      <span className="label">{t('qualifications')}</span>
                      <textarea
                        className="input resize-none"
                        rows={2}
                        maxLength={1000}
                        value={form.qualifications}
                        onChange={(e) =>
                          set('qualifications', e.target.value)
                        }
                        placeholder="BSc Agronomy, University of Rwanda…"
                      />
                    </label>
                  </>
                ) : null}
              </>
            ) : null}

            <label className="block">
              <span className="label">{t('email')}</span>
              <span className="relative block">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  className="input !pl-10"
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => set('email', e.target.value)}
                />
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
                  autoComplete={
                    mode === 'login'
                      ? 'current-password'
                      : 'new-password'
                  }
                  value={form.password}
                  onChange={(e) => set('password', e.target.value)}
                />
              </span>

              {mode === 'register' ? (
                <span className="mt-1 block text-xs text-gray-400">
                  {t('passwordHint')}
                </span>
              ) : null}
            </label>

            {error ? (
              <p
                role="alert"
                className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </p>
            ) : null}

            {notice ? (
              <p
                role="status"
                aria-live="polite"
                className="whitespace-pre-line rounded-xl border border-primary-200 bg-primary-50 px-4 py-4 text-sm leading-relaxed text-primary-900"
              >
                {notice}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={busy}
              className="btn btn-primary w-full"
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : null}

              {mode === 'login' ? t('login') : t('register')}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            {mode === 'login' ? t('noAccount') : t('haveAccount')}{' '}

            <Link
              to={
                mode === 'login'
                  ? '/baza-agronome/register'
                  : '/baza-agronome/login'
              }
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