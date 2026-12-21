import { useVisitCounter } from '@/hooks/useVisitCounter';
import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, Link, Outlet, useParams } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import { SiteLayout } from '@/layouts/SiteLayout';
import { ProtectedAdminRoute } from '@/pages/admin/ProtectedAdminRoute';
import { BazaLangProvider } from '@/baza/i18n';

import { HomePage } from '@/pages/HomePage';
import { ServicesPage } from '@/pages/ServicesPage';
import { AboutPage } from '@/pages/AboutPage';
import { TestimonialsPage } from '@/pages/TestimonialsPage';
import { NewsListPage, NewsArticlePage } from '@/pages/NewsPage';
import { ContactPage } from '@/pages/ContactPage';
import { BecomePartnerPage } from '@/pages/BecomePartnerPage';
import { CareersPage } from '@/pages/CareersPage';
import { TrainingsPage } from '@/pages/TrainingsPage';
import { PrivacyPage } from '@/pages/PrivacyPage';
import { supabase } from '@/lib/supabase';
import type { CompanySettings } from '@/lib/types';
import { AdminLoginPage } from '@/pages/admin/AdminLoginPage';
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';

const AdminNewsPage = lazy(() => import('@/pages/admin/AdminNewsPage').then((m) => ({ default: m.AdminNewsPage })));
const AdminTestimonialsPage = lazy(() => import('@/pages/admin/AdminTestimonialsPage').then((m) => ({ default: m.AdminTestimonialsPage })));
const AdminPartnershipsPage = lazy(() => import('@/pages/admin/AdminPartnershipsPage').then((m) => ({ default: m.AdminPartnershipsPage })));
const AdminServicesPage = lazy(() => import('@/pages/admin/AdminServicesPage').then((m) => ({ default: m.AdminServicesPage })));
const AdminHomepagePage = lazy(() => import('@/pages/admin/AdminHomepagePage').then((m) => ({ default: m.AdminHomepagePage })));
const AdminTeamPage = lazy(() => import('@/pages/admin/AdminTeamPage').then((m) => ({ default: m.AdminTeamPage })));
const AdminMessagesPage = lazy(() => import('@/pages/admin/AdminMessagesPage').then((m) => ({ default: m.AdminMessagesPage })));
const AdminSettingsPage = lazy(() => import('@/pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage })));
const AdminUsersPage = lazy(() => import('@/pages/admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage })));
const AdminActivityPage = lazy(() => import('@/pages/admin/AdminActivityPage').then((m) => ({ default: m.AdminActivityPage })));
const AdminCareersPage = lazy(() => import('@/pages/admin/AdminCareersPage').then((m) => ({ default: m.AdminCareersPage })));
const AdminTrainingsPage = lazy(() => import('@/pages/admin/AdminTrainingsPage').then((m) => ({ default: m.AdminTrainingsPage })));
const AdminBazaPage = lazy(() => import('@/pages/admin/AdminBazaPage').then((m) => ({ default: m.AdminBazaPage })));

const BazaLandingPage = lazy(() => import('@/baza/pages/BazaLandingPage').then((m) => ({ default: m.BazaLandingPage })));
const BazaAuthPage = lazy(() => import('@/baza/pages/BazaAuthPage').then((m) => ({ default: m.BazaAuthPage })));
const BazaDashboardPage = lazy(() => import('@/baza/pages/BazaDashboardPage').then((m) => ({ default: m.BazaDashboardPage })));

function PageFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-200 border-t-primary-500" />
    </div>
  );
}

function Lazy({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<PageFallback />}>{children}</Suspense>;
}

function SiteRoute() {
  return (
    <SiteLayout>
      <Outlet />
    </SiteLayout>
  );
}

function ArticleRoute() {
  const { slug } = useParams<{ slug: string }>();
  return <NewsArticlePage slug={slug ?? ''} />;
}

function ContactPageWrapper() {
  return <ContactPageWithSettings />;
}

/** ContactPage needs the company settings; SiteLayout fetches them separately. */
function ContactPageWithSettings() {
  const [settings, setSettings] = useState<CompanySettings | null>(null);
  useEffect(() => {
    let cancelled = false;
    supabase
      .from('company_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle()
      .then(({ data }) => {
        if (!cancelled) setSettings((data as CompanySettings) ?? null);
      });
    return () => {
      cancelled = true;
    };
  }, []);
  return <ContactPage settings={settings} />;
}

function NotFoundPage() {
  return (
    <div className="container-xl flex min-h-[70vh] flex-col items-center justify-center py-24 text-center">
      <p className="font-display text-6xl font-bold text-primary-200">404</p>
      <h1 className="mt-4 font-display text-2xl font-bold text-dark-900">Page Not Found</h1>
      <p className="mt-2 max-w-sm text-sm text-gray-500">
        The page you are looking for doesn't exist or has been moved.
      </p>
      <Link to="/" className="btn-primary mt-8">Back to Home</Link>
    </div>
  );
}

export default function App() {
   useVisitCounter();

  return (
    <BrowserRouter>
      <AuthProvider>
        <BazaLangProvider>
        <Routes>
          {/* Public site */}
          <Route element={<SiteRoute />}>
            <Route index element={<HomePage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/testimonials" element={<TestimonialsPage />} />
            <Route path="/news" element={<NewsListPage />} />
            <Route path="/news/:slug" element={<ArticleRoute />} />
            <Route path="/contact" element={<ContactPageWrapper />} />
            <Route path="/careers" element={<CareersPage />} />
            <Route path="/trainings" element={<TrainingsPage />} />
            <Route path="/become-a-partner" element={<BecomePartnerPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/baza-agronome" element={<Lazy><BazaLandingPage /></Lazy>} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* BazaAgronome standalone screens: full-screen pages without the HINGANEXUS
              header, so their own branding and language selector never collide with it */}
          <Route path="/baza-agronome/login" element={<Lazy><BazaAuthPage mode="login" /></Lazy>} />
          <Route path="/baza-agronome/register" element={<Lazy><BazaAuthPage mode="register" /></Lazy>} />
          <Route path="/baza-agronome/dashboard" element={<Lazy><BazaDashboardPage /></Lazy>} />

          {/* Admin */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedAdminRoute>
                <AdminDashboardPage />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/partnerships"
            element={
              <ProtectedAdminRoute>
                <Lazy><AdminPartnershipsPage /></Lazy>
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/testimonials"
            element={
              <ProtectedAdminRoute>
                <Lazy><AdminTestimonialsPage /></Lazy>
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/news"
            element={
              <ProtectedAdminRoute>
                <Lazy><AdminNewsPage /></Lazy>
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/services"
            element={
              <ProtectedAdminRoute>
                <Lazy><AdminServicesPage /></Lazy>
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/homepage"
            element={
              <ProtectedAdminRoute>
                <Lazy><AdminHomepagePage /></Lazy>
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/team"
            element={
              <ProtectedAdminRoute>
                <Lazy><AdminTeamPage /></Lazy>
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/messages"
            element={
              <ProtectedAdminRoute>
                <Lazy><AdminMessagesPage /></Lazy>
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/careers"
            element={
              <ProtectedAdminRoute>
                <Lazy><AdminCareersPage /></Lazy>
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/trainings"
            element={
              <ProtectedAdminRoute>
                <Lazy><AdminTrainingsPage /></Lazy>
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/baza-agronome"
            element={
              <ProtectedAdminRoute>
                <Lazy><AdminBazaPage /></Lazy>
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedAdminRoute>
                <Lazy><AdminUsersPage /></Lazy>
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/activity"
            element={
              <ProtectedAdminRoute>
                <Lazy><AdminActivityPage /></Lazy>
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <ProtectedAdminRoute>
                <Lazy><AdminSettingsPage /></Lazy>
              </ProtectedAdminRoute>
            }
          />
        </Routes>
        </BazaLangProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
