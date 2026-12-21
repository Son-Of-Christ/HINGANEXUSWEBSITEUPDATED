import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Handshake,
  MessageSquareQuote,
  Newspaper,
  Briefcase,
  Inbox,
  ArrowRight,
  Clock,
  FileText,
  Globe,
  RotateCcw,
  Loader2,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { hasPermission } from '@/lib/permissions';
import { formatDateTime, getErrorMessage } from '@/lib/utils';
import type { PartnershipApplication, ActivityLog } from '@/lib/types';

interface Counts {
  partnershipsTotal: number;
  partnershipsNew: number;
  testimonials: number;
  news: number;
  services: number;
  messagesUnread: number;
}

export function AdminDashboardPage() {
  const [counts, setCounts] = useState<Counts | null>(null);
  const [recent, setRecent] = useState<PartnershipApplication[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const { profile } = useAuth();
  const [visits, setVisits] = useState<{ count: number; resetAt: string | null } | null>(null);
  const [resettingVisits, setResettingVisits] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const [
          partnershipsAll, partnershipsNew, testimonials, news, services, messages, recentApps, activityLogs, visits,
        ] = await Promise.all([
          supabase.from('partnership_applications').select('id', { count: 'exact', head: true }),
          supabase.from('partnership_applications').select('id', { count: 'exact', head: true }).eq('status', 'New'),
          supabase.from('testimonials').select('id', { count: 'exact', head: true }).eq('is_published', true),
          supabase.from('news').select('id', { count: 'exact', head: true }).eq('is_published', true),
          supabase.from('services').select('id', { count: 'exact', head: true }),
          supabase.from('contact_messages').select('id', { count: 'exact', head: true }).eq('is_read', false),
          supabase.from('partnership_applications').select('*').order('created_at', { ascending: false }).limit(5),
          supabase.from('admin_activity_logs').select('*').order('created_at', { ascending: false }).limit(6),
          supabase.from('company_settings').select('visits_count, visits_reset_at').eq('id', 1).maybeSingle(),
        ]);
        if (cancelled) return;
        const err = [partnershipsAll, partnershipsNew, testimonials, news, services, messages].find(
          (r) => r.error
        )?.error;
        if (err) throw new Error(getErrorMessage(err));
        setCounts({
          partnershipsTotal: partnershipsAll.count ?? 0,
          partnershipsNew: partnershipsNew.count ?? 0,
          testimonials: testimonials.count ?? 0,
          news: news.count ?? 0,
          services: services.count ?? 0,
          messagesUnread: messages.count ?? 0,
        });
        setRecent((recentApps.data as PartnershipApplication[]) ?? []);
        setLogs((activityLogs.data as ActivityLog[]) ?? []);
        if (visits.data) {
          setVisits({
            count: Number((visits.data as { visits_count: number }).visits_count ?? 0),
            resetAt: (visits.data as { visits_reset_at: string | null }).visits_reset_at,
          });
        }
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const resetVisits = async () => {
    setResettingVisits(true);
    const { error: err } = await supabase.rpc('reset_visit_counter');
    setResettingVisits(false);
    if (!err) {
      setVisits({ count: 0, resetAt: new Date().toISOString() });
    }
  };

  const cards = [
    { label: 'Partnership Applications', value: counts?.partnershipsTotal ?? 0, icon: Handshake, to: '/admin/partnerships', accent: 'bg-primary-50 text-primary-600', show: hasPermission(profile, 'view_partnerships') },
    { label: 'New Applications', value: counts?.partnershipsNew ?? 0, icon: Inbox, to: '/admin/partnerships?status=New', accent: 'bg-amber-50 text-amber-600', show: hasPermission(profile, 'view_partnerships') },
    { label: 'Published Testimonials', value: counts?.testimonials ?? 0, icon: MessageSquareQuote, to: '/admin/testimonials', accent: 'bg-blue-50 text-blue-600', show: hasPermission(profile, 'add_content') },
    { label: 'Published Articles', value: counts?.news ?? 0, icon: Newspaper, to: '/admin/news', accent: 'bg-violet-50 text-violet-600', show: hasPermission(profile, 'add_content') },
    { label: 'Total Services', value: counts?.services ?? 0, icon: Briefcase, to: '/admin/services', accent: 'bg-emerald-50 text-emerald-600', show: hasPermission(profile, 'add_content') },
    { label: 'Unread Messages', value: counts?.messagesUnread ?? 0, icon: FileText, to: '/admin/messages', accent: 'bg-rose-50 text-rose-600', show: hasPermission(profile, 'view_messages') },
  ].filter((card) => card.show);

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="card flex items-center gap-4 p-5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            <Globe className="h-6 w-6" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-2xl font-bold text-dark-900">
              {loading ? '…' : (visits?.count ?? 0).toLocaleString()}
            </p>
            <p className="truncate text-sm text-gray-500">
              Website Visits (unique devices)
            </p>
            {visits?.resetAt ? (
              <p className="text-[11px] text-gray-400">Counting since {formatDateTime(visits.resetAt)}</p>
            ) : null}
          </div>
          <button
            onClick={resetVisits}
            disabled={resettingVisits}
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-gray-200 px-3 text-xs font-semibold text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
            title="Reset the counter to zero and start counting again"
          >
            {resettingVisits ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RotateCcw className="h-3.5 w-3.5" />}
            Reset
          </button>
        </div>
        {cards.map((card) => (
          <Link
            key={card.label}
            to={card.to}
            className="card group flex items-center gap-4 p-5 hover:border-primary-200 hover:shadow-md"
          >
            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${card.accent}`}>
              <card.icon className="h-6 w-6" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-2xl font-bold text-dark-900">
                {loading ? '…' : card.value}
              </p>
              <p className="truncate text-sm text-gray-500">{card.label}</p>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-gray-300 transition group-hover:translate-x-0.5 group-hover:text-primary-500" />
          </Link>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-dark-900">Recent Applications</h2>
            <Link to="/admin/partnerships" className="text-sm font-semibold text-primary-600 hover:text-primary-700">
              View all
            </Link>
          </div>
          {loading ? (
            <p className="py-8 text-center text-sm text-gray-400">Loading…</p>
          ) : recent.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-400">No applications received yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-gray-100">
              {recent.map((app) => (
                <li key={app.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-dark-900">
                      {app.full_name}
                      <span className="ml-2 font-mono text-xs font-normal text-gray-400">
                        {app.reference_number}
                      </span>
                    </p>
                    <p className="truncate text-xs text-gray-500">
                      {app.contribution_type} · {app.country}
                    </p>
                  </div>
                  <StatusBadge status={app.status} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-gray-400" />
            <h2 className="font-display text-lg font-bold text-dark-900">Website Activity</h2>
          </div>
          {logs.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-400">
              No activity recorded yet. Actions you take in this dashboard will appear here.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {logs.map((log) => (
                <li key={log.id} className="flex items-start gap-3 text-sm">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary-400" />
                  <div>
                    <p className="text-dark-900">
                      <span className="font-semibold">{log.action}</span>{' '}
                      <span className="text-gray-500">{log.entity}</span>
                    </p>
                    <p className="text-xs text-gray-400">
                      {log.user_email ?? 'System'} · {formatDateTime(log.created_at)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {profile?.role === 'admin' ? null : null}
        </div>
      </div>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    New: 'bg-blue-50 text-blue-700',
    'Under Review': 'bg-amber-50 text-amber-700',
    Approved: 'bg-primary-50 text-primary-700',
    Rejected: 'bg-red-50 text-red-700',
    Completed: 'bg-gray-100 text-gray-600',
  };
  return (
    <span className={`badge shrink-0 ${styles[status] ?? 'bg-gray-100 text-gray-600'}`}>
      {status}
    </span>
  );
}
