import { useEffect, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Link } from 'react-router-dom';

export function ProtectedAdminRoute({ children }: { children: ReactNode }) {
  const { session, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface">
        <Loader2 className="h-8 w-8 animate-spin text-primary-400" />
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  if (!profile) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-surface px-4 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-500">
          <ShieldAlert className="h-7 w-7" />
        </span>
        <h1 className="font-display text-xl font-bold text-dark-900">No admin profile found</h1>
        <p className="max-w-sm text-sm text-gray-600">
          Your account does not have a website management profile. Ask an existing
          administrator to provision your account.
        </p>
        <Link to="/" className="btn-outline">Back to Website</Link>
      </div>
    );
  }

  return <AdminLayout>{children}</AdminLayout>;
}
