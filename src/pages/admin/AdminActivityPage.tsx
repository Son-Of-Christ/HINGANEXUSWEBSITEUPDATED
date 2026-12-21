import { useEffect, useState } from 'react';
import { History, RotateCcw } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Spinner, EmptyState } from '@/hooks/useContent';
import { Toolbar } from '@/components/admin/AdminUI';
import { getErrorMessage, formatDateTime } from '@/lib/utils';
import type { ActivityLog } from '@/lib/types';

const ACTION_STYLES: Record<string, string> = {
  Created: 'bg-primary-50 text-primary-700',
  Updated: 'bg-blue-50 text-blue-700',
  Deleted: 'bg-red-50 text-red-600',
  Published: 'bg-primary-50 text-primary-700',
  Hid: 'bg-gray-100 text-gray-600',
};

export function AdminActivityPage() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from('admin_activity_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200);
    if (err) setError(getErrorMessage(err));
    setLogs((data as ActivityLog[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = logs.filter((log) =>
    `${log.action} ${log.entity} ${log.user_email ?? ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-dark-900">Activity</h1>
        <p className="text-sm text-gray-500">
          Everything changed on the website and who changed it. Newest first, up to 200 entries.
        </p>
      </div>

      <Toolbar search={search} onSearch={setSearch} placeholder="Search by action, page or user…">
        <button onClick={load} className="btn-outline !py-2 text-xs">
          <RotateCcw className="h-3.5 w-3.5" /> Refresh
        </button>
      </Toolbar>

      {loading ? (
        <Spinner label="Loading activity…" />
      ) : error ? (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<History className="h-10 w-10" />}
          title={search ? 'No matching activity' : 'No activity recorded yet'}
          description={
            search
              ? 'Try a different search.'
              : 'Actions taken in this dashboard will appear here with the user who made them.'
          }
        />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-400">
                <th className="px-5 py-3 font-semibold">Action</th>
                <th className="px-5 py-3 font-semibold">What</th>
                <th className="px-5 py-3 font-semibold">By</th>
                <th className="px-5 py-3 font-semibold">When</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((log) => (
                <tr key={log.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-5 py-3.5">
                    <span
                      className={`badge ${ACTION_STYLES[log.action] ?? 'bg-gray-100 text-gray-600'}`}
                    >
                      {log.action}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="font-medium text-dark-900">{log.entity}</span>
                    {typeof log.details?.title === 'string' ? (
                      <span className="text-gray-500"> — {log.details.title}</span>
                    ) : null}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-gray-500">{log.user_email ?? 'System'}</td>
                  <td className="px-5 py-3.5 text-xs text-gray-500">
                    {formatDateTime(log.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
