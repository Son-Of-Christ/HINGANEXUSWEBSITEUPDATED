// import { useEffect, useState } from 'react';
// import { Link, NavLink, useLocation } from 'react-router-dom';
// import {
//   Menu,
//   X,
//   Sprout,
//   LayoutDashboard,
//   ChevronDown,
//   ChevronRight,
//   Phone,
// } from 'lucide-react';
// import { NAV_LINKS } from '@/lib/constants';
// import { cn } from '@/lib/utils';
// import { useAuth } from '@/contexts/AuthContext';
// import { supabase } from '@/lib/supabase';
// import type { CompanySettings } from '@/lib/types';

// /** Top navbar structure, tuned for agriculture-industry sites:
//  *  few top-level items, a single "What We Do" dropdown, a phone number and a
//  *  high-contrast "Partner With Us" call to action always visible. */
// export function Navbar({ settings }: { settings: CompanySettings | null }) {
//   const [open, setOpen] = useState(false);
//   const [scrolled, setScrolled] = useState(false);
//   const location = useLocation();
//   const { profile } = useAuth();

//   useEffect(() => {
//     const onScroll = () => setScrolled(window.scrollY > 12);
//     onScroll();
//     window.addEventListener('scroll', onScroll, { passive: true });
//     return () => window.removeEventListener('scroll', onScroll);
//   }, []);

//   useEffect(() => {
//     setOpen(false);
//   }, [location]);

//   useEffect(() => {
//     document.body.style.overflow = open ? 'hidden' : '';
//     window.dispatchEvent(new CustomEvent('hn:menu', { detail: open }));
//     return () => {
//       document.body.style.overflow = '';
//       window.dispatchEvent(new CustomEvent('hn:menu', { detail: false }));
//     };
//   }, [open]);

//   const companyName = settings?.company_name ?? 'HINGANEXUS';
//   const phone = settings?.phone || '+250786802046';
//   // Careers/Trainings links appear once the admin enables them in Settings OR
//   // marks any job/training visible on the website.
//   // Careers/Trainings links appear once the admin enables them in Settings OR
//   // marks any job/training visible on the website.
//   const [liveFlags, setLiveFlags] = useState({ show_careers: false, show_trainings: false });
//   useEffect(() => {
//     let cancelled = false;
//     (async () => {
//       const [jobsRes, trainingsRes] = await Promise.all([
//         supabase.from('job_postings').select('id').eq('is_visible', true).limit(1),
//         supabase.from('training_programs').select('id').eq('is_visible', true).limit(1),
//       ]);
//       if (cancelled) return;
//       setLiveFlags({
//         show_careers:
//           settings?.show_careers === true || (jobsRes.data?.length ?? 0) > 0,
//         show_trainings:
//           settings?.show_trainings === true || (trainingsRes.data?.length ?? 0) > 0,
//       });
//     })();
//     return () => {
//       cancelled = true;
//     };
//   }, [settings?.show_careers, settings?.show_trainings]);
//   const extraLinks = [
//     { label: 'BazaAgronome', path: '/baza-agronome', highlight: true },
//     ...(liveFlags.show_careers ? [{ label: 'Careers', path: '/careers', highlight: false }] : []),
//     ...(liveFlags.show_trainings
//       ? [{ label: 'Trainings & Internships', path: '/trainings', highlight: false }]
//       : []),
//   ];

//   return (
//     <>
//       {/* Slim contact bar above the navbar for the key conversion info */}
//       <div className="fixed inset-x-0 top-0 z-50 hidden bg-dark-900 text-white md:block">
//         <div className="container-xl flex h-9 items-center justify-between text-xs">
//           <p className="flex items-center gap-2 text-white/80">
//             <Sprout className="h-3.5 w-3.5 text-primary-300" />
//             Modern agriculture in Musanze, Northern Province — Rwanda
//           </p>
//           <div className="flex items-center gap-5">
//             <a
//               href={`tel:${phone.replace(/\s/g, '')}`}
//               className="flex items-center gap-1.5 font-medium text-white/90 transition-colors hover:text-primary-300"
//             >
//               <Phone className="h-3.5 w-3.5" />
//               {phone}
//             </a>
//             <a
//               href="mailto:hinganexus@gmail.com"
//               className="hidden font-medium text-white/90 transition-colors hover:text-primary-300 lg:inline"
//             >
//               hinganexus@gmail.com
//             </a>
//           </div>
//         </div>
//       </div>

//       <header
//         className={cn(
//           'fixed inset-x-0 top-0 z-40 transition-all duration-300 md:top-9',
//           scrolled
//             ? 'bg-white/95 shadow-md shadow-dark-900/5 backdrop-blur'
//             : 'bg-transparent'
//         )}
//       >
//         <div className="container-xl flex h-18 items-center justify-between py-3">
//           <Link
//             to="/"
//             className="inline-flex shrink-0 items-center"
//             aria-label={`${companyName} home`}
//           >
//             <img
//               src="/hinganexus-horizontal-transparent.png"
//               alt="HingaNexus — Agriculture Research and Innovation"
//               className="h-auto w-[min(62vw,260px)] object-contain"
//             />
//           </Link>

//           <nav className="hidden items-center gap-1 xl:flex" aria-label="Main navigation">
//             <NavTab link={NAV_LINKS[0]} scrolled={scrolled} />
//             <DropdownLink scrolled={scrolled} />
//             {NAV_LINKS.slice(5).map((link) => (
//               <NavTab key={link.path} link={link} scrolled={scrolled} />
//             ))}
//             <NavLink
//               to="/baza-agronome"
//               className={({ isActive }) =>
//                 cn(
//                   'flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
//                   isActive
//                     ? 'bg-primary-50 text-primary-700'
//                     : 'bg-primary-400/10 text-primary-700 hover:bg-primary-400/20'
//                 )
//               }
//             >
//               <Sprout className="h-4 w-4" />
//               BazaAgronome
//             </NavLink>
//             {extraLinks
//               .filter((link) => link.path !== '/baza-agronome')
//               .map((link) => (
//                 <NavTab key={link.path} link={link} scrolled={scrolled} />
//               ))}
//           </nav>

//           <div className="hidden items-center gap-3 xl:flex">
//             <a
//               href={`tel:${phone.replace(/\s/g, '')}`}
//               className={cn(
//                 'flex items-center gap-1.5 rounded-lg px-2 py-2 text-sm font-semibold transition-colors',
//                 scrolled ? 'text-dark-900 hover:text-primary-600' : 'text-white/90 hover:text-white'
//               )}
//             >
//               <Phone className="h-4 w-4" />
//               {phone}
//             </a>
//             {profile ? (
//               <Link
//                 to="/admin"
//                 className="btn border-2 border-primary-400 !py-2 text-primary-600 hover:bg-primary-50"
//               >
//                 <LayoutDashboard className="h-4 w-4" />
//                 Dashboard
//               </Link>
//             ) : (
//               <Link
//                 to="/become-a-partner"
//                 className="btn bg-primary-400 !py-2 text-white shadow-md shadow-primary-400/30 hover:bg-primary-500"
//               >
//                 Partner With Us
//               </Link>
//             )}
//           </div>

//           <button
//             className={cn(
//               'flex h-11 w-11 items-center justify-center rounded-lg transition-colors xl:hidden',
//               scrolled ? 'text-dark-900 hover:bg-gray-100' : 'text-white hover:bg-white/10'
//             )}
//             onClick={() => setOpen(!open)}
//             aria-label={open ? 'Close menu' : 'Open menu'}
//             aria-expanded={open}
//           >
//             {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
//           </button>
//         </div>
//       </header>

//       {/* Mobile menu */}
//       <div
//         className={cn(
//           'fixed inset-0 z-40 bg-dark-900/50 backdrop-blur-sm transition-opacity duration-300 xl:hidden',
//           open ? 'opacity-100' : 'pointer-events-none opacity-0'
//         )}
//         onClick={() => setOpen(false)}
//       />
//       <aside
//         className={cn(
//           'fixed right-0 top-0 z-50 flex h-full w-80 max-w-[85vw] flex-col bg-white shadow-2xl transition-transform duration-300 xl:hidden',
//           open ? 'translate-x-0' : 'translate-x-full'
//         )}
//         aria-hidden={!open}
//       >
//         <div className="flex items-center justify-between gap-3 border-b border-gray-100 p-4">
//           <Link to="/" className="block w-[min(62vw,220px)] shrink-0" aria-label={`${companyName} home`}>
//             <img
//               src="/hinganexus-horizontal-transparent.png"
//               alt="HingaNexus — Agriculture Research and Innovation"
//               className="h-auto w-full object-contain"
//             />
//           </Link>
//           <button
//             onClick={() => setOpen(false)}
//             className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100"
//             aria-label="Close menu"
//           >
//             <X className="h-5 w-5" />
//           </button>
//         </div>
//         <nav className="flex-1 overflow-y-auto p-4" aria-label="Mobile navigation">
//           {[
//             ...NAV_LINKS.filter((link) => !link.path.includes('#')),
//             ...extraLinks,
//           ].map((link) => (
//             <Link
//               key={link.label}
//               to={link.path}
//               className={cn(
//                 'flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors hover:bg-primary-50 hover:text-primary-600',
//                 'highlight' in link && link.highlight
//                   ? 'bg-primary-400/10 font-semibold text-primary-700'
//                   : 'text-dark-900'
//               )}
//             >
//               {link.label}
//               <ChevronRight className="h-4 w-4 text-gray-300" />
//             </Link>
//           ))}
//         </nav>
//         <div className="border-t border-gray-100 p-4">
//           <a href={`tel:${phone.replace(/\s/g, '')}`} className="btn-outline w-full !mb-2">
//             <Phone className="h-4 w-4" /> {phone}
//           </a>
//           <Link to="/become-a-partner" className="btn-primary w-full">
//             Partner With Us
//           </Link>
//         </div>
//       </aside>
//     </>
//   );
// }



// function NavTab({
//   link,
//   scrolled,
// }: {
//   link: { label: string; path: string; highlight?: boolean };
//   scrolled: boolean;
// }) {
//   return (
//     <NavLink
//       to={link.path}
//       className={({ isActive }) =>
//         cn(
//           'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
//           scrolled
//             ? isActive
//               ? 'text-primary-600'
//               : 'text-dark-900 hover:text-primary-600'
//             : 'text-white/90 hover:text-white'
//         )
//       }
//     >
//       {link.label}
//     </NavLink>
//   );
// }

// /** Dropdown grouping the service detail anchors under a clearer label. */
// function DropdownLink({ scrolled }: { scrolled: boolean }) {
//   const [open, setOpen] = useState(false);
//   const items = NAV_LINKS.slice(2, 5);
//   return (
//     <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
//       <NavLink
//         to="/services"
//         end
//         className={({ isActive }) =>
//           cn(
//             'flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
//             scrolled
//               ? isActive || open
//                 ? 'text-primary-600'
//                 : 'text-dark-900 hover:text-primary-600'
//               : 'text-white/90 hover:text-white'
//           )
//         }
//         aria-expanded={open}
//         aria-haspopup="true"
//       >
//         What We Do
//         <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', open && 'rotate-180')} />
//       </NavLink>
//       {open ? (
//         <div className="absolute left-0 top-full w-64 rounded-xl border border-gray-100 bg-white p-2 shadow-xl">
//           {items.map((item) => (
//             <Link
//               key={item.label}
//               to={item.path}
//               className="block rounded-lg px-3 py-2.5 text-sm font-medium text-dark-900 hover:bg-primary-50 hover:text-primary-600"
//             >
//               {item.label}
//             </Link>
//           ))}
//         </div>
//       ) : null}
//     </div>
//   );
// }
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  Sprout,
  LayoutDashboard,
  ChevronDown,
  ChevronRight,
  Phone,
} from 'lucide-react';
import { NAV_LINKS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import type { CompanySettings } from '@/lib/types';

/** Top navbar structure, tuned for agriculture-industry sites:
 *  few top-level items, a single "What We Do" dropdown, a phone number and a
 *  high-contrast "Partner With Us" call to action always visible. */
export function Navbar({ settings }: { settings: CompanySettings | null }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { profile } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    window.dispatchEvent(new CustomEvent('hn:menu', { detail: open }));
    return () => {
      document.body.style.overflow = '';
      window.dispatchEvent(new CustomEvent('hn:menu', { detail: false }));
    };
  }, [open]);

  const companyName = settings?.company_name ?? 'HINGANEXUS';
  const phone = settings?.phone || '+250786802046';
  // Careers/Trainings links appear once the admin enables them in Settings OR
  // marks any job/training visible on the website.
  // Careers/Trainings links appear once the admin enables them in Settings OR
  // marks any job/training visible on the website.
  const [liveFlags, setLiveFlags] = useState({ show_careers: false, show_trainings: false });
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [jobsRes, trainingsRes] = await Promise.all([
        supabase.from('job_postings').select('id').eq('is_visible', true).limit(1),
        supabase.from('training_programs').select('id').eq('is_visible', true).limit(1),
      ]);
      if (cancelled) return;
      setLiveFlags({
        show_careers:
          settings?.show_careers === true || (jobsRes.data?.length ?? 0) > 0,
        show_trainings:
          settings?.show_trainings === true || (trainingsRes.data?.length ?? 0) > 0,
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [settings?.show_careers, settings?.show_trainings]);
  const extraLinks = [
    { label: 'BazaAgronome', path: '/baza-agronome', highlight: true },
    ...(liveFlags.show_careers ? [{ label: 'Careers', path: '/careers', highlight: false }] : []),
    ...(liveFlags.show_trainings
      ? [{ label: 'Trainings & Internships', path: '/trainings', highlight: false }]
      : []),
  ];

  return (
    <>
      {/* Slim contact bar above the navbar for the key conversion info */}
      <div className="fixed inset-x-0 top-0 z-50 hidden bg-dark-900 text-white md:block">
        <div className="container-xl flex h-9 items-center justify-between text-xs">
          <p className="flex items-center gap-2 text-white/80">
            <Sprout className="h-3.5 w-3.5 text-primary-300" />
            Modern agriculture in Musanze, Northern Province — Rwanda
          </p>
          <div className="flex items-center gap-5">
            <a
              href={`tel:${phone.replace(/\s/g, '')}`}
              className="flex items-center gap-1.5 font-medium text-white/90 transition-colors hover:text-primary-300"
            >
              <Phone className="h-3.5 w-3.5" />
              {phone}
            </a>
            <a
              href="mailto:hinganexus@gmail.com"
              className="hidden font-medium text-white/90 transition-colors hover:text-primary-300 lg:inline"
            >
              hinganexus@gmail.com
            </a>
          </div>
        </div>
      </div>

      <header
        className={cn(
          // Keep the navbar fully opaque from the first page load so the
          // transparent logo stays crisp over every hero slider image.
          'fixed inset-x-0 top-0 z-40 bg-white shadow-sm shadow-dark-900/5 transition-all duration-300 md:top-9',
          scrolled && 'shadow-md shadow-dark-900/10'
        )}
      >
        <div className="container-xl flex h-18 items-center justify-between py-3">
          <Link
            to="/"
            className="inline-flex shrink-0 items-center"
            aria-label={`${companyName} home`}
          >
            <img
              src="/hinganexus-horizontal-transparent.png"
              alt="HingaNexus — Agriculture Research and Innovation"
              className="h-auto w-[min(62vw,260px)] object-contain opacity-100"
            />
          </Link>

          <nav className="hidden items-center gap-1 xl:flex" aria-label="Main navigation">
            <NavTab link={NAV_LINKS[0]} scrolled={true} />
            <DropdownLink scrolled={true} />
            {NAV_LINKS.slice(5).map((link) => (
              <NavTab key={link.path} link={link} scrolled={true} />
            ))}
            <NavLink
              to="/baza-agronome"
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
                  isActive
                    ? 'bg-primary-50 text-primary-700'
                    : 'bg-primary-400/10 text-primary-700 hover:bg-primary-400/20'
                )
              }
            >
              <Sprout className="h-4 w-4" />
              BazaAgronome
            </NavLink>
            {extraLinks
              .filter((link) => link.path !== '/baza-agronome')
              .map((link) => (
                <NavTab key={link.path} link={link} scrolled={true} />
              ))}
          </nav>

          <div className="hidden items-center gap-3 xl:flex">
            <a
              href={`tel:${phone.replace(/\s/g, '')}`}
              className={cn(
                'flex items-center gap-1.5 rounded-lg px-2 py-2 text-sm font-semibold transition-colors',
                'text-dark-900 hover:text-primary-600'
              )}
            >
              <Phone className="h-4 w-4" />
              {phone}
            </a>
            {profile ? (
              <Link
                to="/admin"
                className="btn border-2 border-primary-400 !py-2 text-primary-600 hover:bg-primary-50"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
            ) : (
              <Link
                to="/become-a-partner"
                className="btn bg-primary-400 !py-2 text-white shadow-md shadow-primary-400/30 hover:bg-primary-500"
              >
                Partner With Us
              </Link>
            )}
          </div>

          <button
            className={cn(
              'flex h-11 w-11 items-center justify-center rounded-lg transition-colors xl:hidden',
              'text-dark-900 hover:bg-gray-100'
            )}
            onClick={() => setOpen(!open)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </header>

      {/* Mobile menu */}
      <div
        className={cn(
          'fixed inset-0 z-40 bg-dark-900/50 backdrop-blur-sm transition-opacity duration-300 xl:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        )}
        onClick={() => setOpen(false)}
      />
      <aside
        className={cn(
          'fixed right-0 top-0 z-50 flex h-full w-80 max-w-[85vw] flex-col bg-white shadow-2xl transition-transform duration-300 xl:hidden',
          open ? 'translate-x-0' : 'translate-x-full'
        )}
        aria-hidden={!open}
      >
        <div className="flex items-center justify-between gap-3 border-b border-gray-100 p-4">
          <Link to="/" className="block w-[min(62vw,220px)] shrink-0" aria-label={`${companyName} home`}>
            <img
              src="/hinganexus-horizontal-transparent.png"
              alt="HingaNexus — Agriculture Research and Innovation"
              className="h-auto w-full object-contain"
            />
          </Link>
          <button
            onClick={() => setOpen(false)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto p-4" aria-label="Mobile navigation">
          {[
            ...NAV_LINKS.filter((link) => !link.path.includes('#')),
            ...extraLinks,
          ].map((link) => (
            <Link
              key={link.label}
              to={link.path}
              className={cn(
                'flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors hover:bg-primary-50 hover:text-primary-600',
                'highlight' in link && link.highlight
                  ? 'bg-primary-400/10 font-semibold text-primary-700'
                  : 'text-dark-900'
              )}
            >
              {link.label}
              <ChevronRight className="h-4 w-4 text-gray-300" />
            </Link>
          ))}
        </nav>
        <div className="border-t border-gray-100 p-4">
          <a href={`tel:${phone.replace(/\s/g, '')}`} className="btn-outline w-full !mb-2">
            <Phone className="h-4 w-4" /> {phone}
          </a>
          <Link to="/become-a-partner" className="btn-primary w-full">
            Partner With Us
          </Link>
        </div>
      </aside>
    </>
  );
}



function NavTab({
  link,
  scrolled,
}: {
  link: { label: string; path: string; highlight?: boolean };
  scrolled: boolean;
}) {
  return (
    <NavLink
      to={link.path}
      className={({ isActive }) =>
        cn(
          'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
          scrolled
            ? isActive
              ? 'text-primary-600'
              : 'text-dark-900 hover:text-primary-600'
            : 'text-white/90 hover:text-white'
        )
      }
    >
      {link.label}
    </NavLink>
  );
}

/** Dropdown grouping the service detail anchors under a clearer label. */
function DropdownLink({ scrolled }: { scrolled: boolean }) {
  const [open, setOpen] = useState(false);
  const items = NAV_LINKS.slice(2, 5);
  return (
    <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <NavLink
        to="/services"
        end
        className={({ isActive }) =>
          cn(
            'flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
            scrolled
              ? isActive || open
                ? 'text-primary-600'
                : 'text-dark-900 hover:text-primary-600'
              : 'text-white/90 hover:text-white'
          )
        }
        aria-expanded={open}
        aria-haspopup="true"
      >
        What We Do
        <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', open && 'rotate-180')} />
      </NavLink>
      {open ? (
        <div className="absolute left-0 top-full w-64 rounded-xl border border-gray-100 bg-white p-2 shadow-xl">
          {items.map((item) => (
            <Link
              key={item.label}
              to={item.path}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-dark-900 hover:bg-primary-50 hover:text-primary-600"
            >
              {item.label}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
