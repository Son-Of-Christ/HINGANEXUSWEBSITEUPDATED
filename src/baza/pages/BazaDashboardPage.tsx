import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useSeo } from '@/hooks/useSeo';
import { useBazaT } from '@/baza/i18n';
import { useBazaAccount } from '@/baza/useBazaAccount';
import { BazaBrand } from '@/baza/components/DashboardShell';
import { FarmerDashboard } from '@/baza/pages/FarmerDashboard';
import { AgronomistDashboard } from '@/baza/pages/AgronomistDashboard';

export function BazaDashboardPage() {
  const { t } = useBazaT();
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { user, account, agronomist, loading, reload } = useBazaAccount();
  const initialConversation = params.get('c');

  useSeo({ title: `${t('dashboard')} | BazaAgronome`, path: '/baza-agronome/dashboard', noindex: true });

  const logout = async () => {
    await signOut();
    navigate('/baza-agronome');
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface">
        <Loader2 className="h-8 w-8 animate-spin text-primary-400" />
      </div>
    );
  }

  if (!user) {
    const next = initialConversation ? `?c=${encodeURIComponent(initialConversation)}` : '';
    return <Navigate to={`/baza-agronome/login${next ? `?next=${encodeURIComponent(`/baza-agronome/dashboard${next}`)}` : ''}`} replace />;
  }

  if (!account || !account.is_active || (account.account_type === 'agronomist' && (!agronomist || !agronomist.is_active))) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-surface p-6 text-center">
        <BazaBrand />
        <div className="mt-8 max-w-md rounded-2xl border border-amber-200 bg-white p-6 shadow-sm">
          <AlertTriangle className="mx-auto h-8 w-8 text-amber-500" />
          <p className="mt-3 text-sm leading-relaxed text-gray-700">
            {!account ? t('notBazaAccount') : t('accountInactive')}
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <button onClick={logout} className="btn btn-primary">{t('logout')}</button>
            <Link to="/" className="btn btn-outline">{t('backToSite')}</Link>
          </div>
        </div>
      </div>
    );
  }

  if (account.account_type === 'agronomist' && agronomist) {
    return (
      <AgronomistDashboard
        account={account}
        agronomist={agronomist}
        initialConversation={initialConversation}
        onLogout={logout}
        onProfileSaved={reload}
      />
    );
  }

  return (
    <FarmerDashboard
      account={account}
      initialConversation={initialConversation}
      onLogout={logout}
      onProfileSaved={reload}
    />
  );
}
