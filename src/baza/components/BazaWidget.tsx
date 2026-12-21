import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Sprout, Users, Stethoscope, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useBazaT } from '@/baza/i18n';
import { LanguageSelect } from '@/baza/components/bits';
import { useBazaSettings } from '@/baza/useBazaSettings';

/** Floating circular BazaAgronome launcher on the homepage.
 *  Hides while the mobile navigation drawer is open (it announces itself
 *  through the `hn:menu` window event) and comes back when it closes. */
export function BazaWidget() {
  const { t } = useBazaT();
  const settings = useBazaSettings();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolling, setScrolling] = useState(false);

  useEffect(() => {
    const onMenu = (e: Event) => setMenuOpen((e as CustomEvent<boolean>).detail === true);
    window.addEventListener('hn:menu', onMenu);
    return () => window.removeEventListener('hn:menu', onMenu);
  }, []);

  // Hide while the page is scrolling, reappear shortly after it stops.
  useEffect(() => {
    let timer = 0;
    const onScroll = () => {
      setScrolling(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setScrolling(false), 200);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(timer);
    };
  }, []);

  if (settings && !settings.widget_enabled) return null;
  if (menuOpen) return null;
  if (scrolling && !open) return null;

  const options = [
    { icon: Users, title: t('optFarmer'), text: t('optFarmerDesc'), to: '/baza-agronome/register' },
    { icon: Stethoscope, title: t('optAgronomist'), text: t('optAgronomistDesc'), to: '/baza-agronome/register?as=agronomist' },
    { icon: Info, title: t('optAbout'), text: t('optAboutDesc'), to: '/baza-agronome#about' },
  ];

  return (
    <div className="fixed right-4 top-1/2 z-[60] -translate-y-1/2 flex flex-col items-end gap-3">
      {open ? (
        <div className="w-72 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl animate-fade-up mr-4">
          <div className="flex items-center justify-between bg-gradient-to-r from-dark-900 to-primary-800 px-4 py-3">
            <div>
              <p className="font-display text-sm font-bold text-white">{t('brand')}</p>
              <p className="text-[11px] text-primary-200">{t('widgetSubtitle')}</p>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white"
              aria-label={t('close')}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="p-3">
            {options.map((o) => (
              <Link
                key={o.title}
                to={o.to}
                onClick={() => setOpen(false)}
                className="group flex items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-primary-50"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600 transition-colors group-hover:bg-primary-400 group-hover:text-white">
                  <o.icon className="h-[18px] w-[18px]" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-dark-900">{o.title}</span>
                  <span className="block text-xs leading-snug text-gray-500">{o.text}</span>
                </span>
              </Link>
            ))}
            <div className="mt-2 flex items-center justify-between border-t border-gray-100 px-2.5 pt-2.5">
              <span className="text-[11px] font-medium text-gray-400">{t('language')}</span>
              <LanguageSelect />
            </div>
          </div>
        </div>
      ) : null}

   

<button
  onClick={() => setOpen((o) => !o)}
  aria-label={`${t('brand')} – ${t('tagline')}`}
  aria-expanded={open}
  className="group relative flex animate-float items-center gap-3 p-1"
>
  {/* <span className="hidden rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-dark-900 shadow-lg sm:block">
    {t('brand')} – {t('tagline')}
  </span> */}

{/* <span className="hidden sm:flex flex-col items-center gap-1 rounded-xl bg-white px-2.5 py-2 shadow-lg">
  <span className="whitespace-nowrap font-display text-base font-extrabold leading-none tracking-tight">
    <span className="text-[#073B27]">Baza</span>
    <span className="text-[#5B9F16]">Agronome</span>
  </span>

  <span className="flex w-full items-center gap-1">
    <span className="h-0.5 w-3 shrink-0 rounded-full bg-[#176B24]" />
    <span className="whitespace-nowrap rounded-full bg-[#087522] px-2.5 py-0.5 text-[10px] font-semibold italic text-white">
      Ask an Agronomist
    </span>
    <span className="h-0.5 w-3 shrink-0 rounded-full bg-[#176B24]" />
  </span>
</span> */}

<span className="hidden sm:flex flex-col items-center gap-0.5 rounded-lg bg-white px-1.5 py-1 shadow-lg">
  <span className="whitespace-nowrap font-sans text-[17px] font-black leading-none tracking-[-0.8px]">
    <span className="text-[#073B27]">Baza</span>
    <span className="text-[#5B9F16]">Agronome</span>
  </span>

  <span className="flex items-center gap-1">
    <span className="h-0.5 w-3 rounded-full bg-[#176B24]" />
    <span className="whitespace-nowrap rounded-full bg-[#087522] px-2.5 py-0.5 font-sans text-[10px] font-bold italic leading-tight text-white">
      Ask an Agronomist
    </span>
    <span className="h-0.5 w-3 rounded-full bg-[#176B24]" />
  </span>
</span>


  <span className="relative flex h-14 w-14 items-center justify-center">
    {/* Keep the original pulsing animation */}
    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary-400 opacity-50" />

    {/* Clear logo inside the animated circle */}
    <span className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white shadow-xl ring-4 ring-white transition-transform duration-300 group-hover:scale-105">
      {settings?.logo_url ? (
        <img
          src={settings.logo_url}
          alt="BazaAgronome logo"
          className="h-full w-full rounded-full object-cover opacity-100"
        />
      ) : (
        <Sprout className="h-7 w-7 text-primary-600" />
      )}
    </span>
  </span>
</button>

    </div>
  );
}
