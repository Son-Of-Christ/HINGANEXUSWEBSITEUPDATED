import { useEffect, useState } from 'react';
import {
  Plus,
  Loader2,
  Pencil,
  Trash2,
  ShieldCheck,
  ShieldAlert,
  KeyRound,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Spinner, ErrorState, EmptyState } from '@/hooks/useContent';
import { AdminModal, ConfirmDialog } from '@/components/admin/AdminUI';
import { logActivity } from '@/services/storage';
import { getErrorMessage, formatDate } from '@/lib/utils';
import { PERMISSION_LABELS } from '@/lib/types';
import { useAuth } from '@/contexts/AuthContext';
import type { Profile } from '@/lib/types';

const ALL_PERMISSION_KEYS = Object.keys(PERMISSION_LABELS);

const DEFAULT_PERMISSIONS: Record<string, boolean> = {
  view_partnerships: false,
  reply_email: false,
  view_messages: false,
  add_content: false,
  edit_content: false,
  delete_content: false,
};

interface DashboardUser {
  id: string;
  email: string;
  full_name: string | null;
  role: 'admin' | 'editor' | 'viewer';
  permissions: Record<string, boolean> | null;
  last_login_at: string | null;
  created_at: string;
}

export function AdminUsersPage() {
  const { profile: myProfile } = useAuth();
  const [users, setUsers] = useState<DashboardUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<DashboardUser | null>(null);
  const [deleting, setDeleting] = useState<DashboardUser | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: true });
    if (err) setError(getErrorMessage(err));
    setUsers((data as DashboardUser[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const removeUser = async (user: DashboardUser) => {
    const session = await supabase.auth.getSession();
    const token = session.data.session?.access_token;
    if (!token) {
      setError('Your session expired. Please sign in again.');
      return;
    }
    const res = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/manage-admin-users/delete`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ user_id: user.id }),
      }
    );
    const json = await res.json().catch(() => ({ ok: false, error: 'Unexpected response' }));
    if (!res.ok || !json.ok) {
      setError(json.error ?? 'Could not delete this user');
      return;
    }
    await logActivity('Deleted', 'dashboard user', user.id, { email: user.email });
    setDeleting(null);
    load();
  };

  if (loading) return <Spinner label="Loading users…" />;
  if (error && users.length === 0) return <ErrorState message={error} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-dark-900">Dashboard Users</h1>
          <p className="text-sm text-gray-500">
            Create accounts with an email and password, then choose exactly what each person can do.
            Administrators always have full access.
          </p>
        </div>
        <button onClick={() => setCreating(true)} className="btn-primary !py-2.5">
          <Plus className="h-4 w-4" /> Add User
        </button>
      </div>

      {error ? (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>
      ) : null}

      {users.length === 0 ? (
        <EmptyState title="No users found" description="Add your first dashboard user." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-400">
                <th className="px-5 py-3 font-semibold">User</th>
                <th className="px-5 py-3 font-semibold">Role</th>
                <th className="px-5 py-3 font-semibold">Permissions</th>
                <th className="px-5 py-3 font-semibold">Last Sign-in</th>
                <th className="px-5 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-dark-900">{user.full_name ?? '—'}</p>
                    <p className="text-xs text-gray-400">{user.email}</p>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`badge ${
                        user.role === 'admin'
                          ? 'bg-primary-50 text-primary-700'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {user.role === 'admin' ? (
                        <ShieldCheck className="h-3 w-3" />
                      ) : (
                        <ShieldAlert className="h-3 w-3" />
                      )}
                      {user.role}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-xs text-gray-500">
                    {user.role === 'admin'
                      ? 'Full access'
                      : ALL_PERMISSION_KEYS.filter(
                          (k) => user.permissions?.[k] === true
                        )
                          .map((k) => PERMISSION_LABELS[k].label)
                          .join(', ') || 'No permissions'}
                  </td>
                  <td className="px-5 py-4 text-xs text-gray-500">
                    {user.last_login_at ? formatDate(user.last_login_at) : 'Never'}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setEditing(user)}
                        disabled={user.id === myProfile?.id}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-primary-50 hover:text-primary-600 disabled:cursor-not-allowed disabled:opacity-30"
                        title={user.id === myProfile?.id ? 'You cannot edit your own role here' : 'Edit user'}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleting(user)}
                        disabled={user.id === myProfile?.id}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"
                        title="Delete user"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {creating ? (
        <UserForm
          onClose={() => setCreating(false)}
          onSaved={() => {
            setCreating(false);
            load();
          }}
        />
      ) : null}

      {editing ? (
        <UserForm
          initial={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      ) : null}

      {deleting ? (
        <ConfirmDialog
          title="Delete this user?"
          message={`${deleting.email} will lose access to the dashboard immediately. This cannot be undone.`}
          onConfirm={() => removeUser(deleting)}
          onCancel={() => setDeleting(null)}
        />
      ) : null}
    </div>
  );
}

function UserForm({
  initial,
  onClose,
  onSaved,
}: {
  initial?: DashboardUser;
  onClose: () => void;
  onSaved: () => void;
}) {
  const isEdit = Boolean(initial);
  const [form, setForm] = useState({
    full_name: initial?.full_name ?? '',
    email: initial?.email ?? '',
    password: '',
    role: (initial?.role ?? 'viewer') as DashboardUser['role'],
    permissions: { ...DEFAULT_PERMISSIONS, ...(initial?.permissions ?? {}) } as Record<string, boolean>,
  });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const togglePermission = (key: string, value: boolean) =>
    setForm((f) => ({ ...f, permissions: { ...f.permissions, [key]: value } }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setSaving(true);
    try {
      const session = await supabase.auth.getSession();
      const token = session.data.session?.access_token;
      if (!token) throw new Error('Your session expired. Please sign in again.');

      const action = isEdit ? 'update' : 'create';
      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/manage-admin-users/${action}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(
            isEdit
              ? {
                  user_id: initial!.id,
                  full_name: form.full_name,
                  role: form.role,
                  permissions: form.permissions,
                  ...(form.password ? { password: form.password } : {}),
                }
              : {
                  email: form.email.trim(),
                  password: form.password,
                  full_name: form.full_name,
                  role: form.role,
                  permissions: form.permissions,
                }
          ),
        }
      );
      const json = await res.json().catch(() => ({ ok: false, error: 'Unexpected response' }));
      if (!res.ok || !json.ok) throw new Error(json.error ?? 'Request failed');

      await logActivity(isEdit ? 'Updated' : 'Created', 'dashboard user', json.user_id ?? initial?.id ?? null, {
        email: form.email || initial?.email,
        role: form.role,
      });
      onSaved();
    } catch (submitErr) {
      setErr(getErrorMessage(submitErr));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminModal title={isEdit ? 'Edit User' : 'Add Dashboard User'} onClose={onClose} wide>
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="u-name" className="label">Full Name</label>
            <input
              id="u-name"
              className="input"
              value={form.full_name}
              onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
            />
          </div>
          <div>
            <label htmlFor="u-role" className="label">Role</label>
            <select
              id="u-role"
              className="input"
              value={form.role}
              onChange={(e) =>
                setForm((f) => ({ ...f, role: e.target.value as DashboardUser['role'] }))
              }
            >
              <option value="viewer">Viewer — only what you allow below</option>
              <option value="editor">Editor — content team member</option>
              <option value="admin">Administrator — full access</option>
            </select>
          </div>
        </div>
        {!isEdit ? (
          <div>
            <label htmlFor="u-email" className="label">Email *</label>
            <input
              id="u-email"
              type="email"
              className="input"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              required
            />
          </div>
        ) : null}
        <div>
          <label htmlFor="u-pass" className="label">
            {isEdit ? 'New Password (leave empty to keep current)' : 'Password *'}
          </label>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              id="u-pass"
              type="password"
              minLength={6}
              className="input pl-10"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              required={!isEdit}
              placeholder="At least 6 characters"
            />
          </div>
        </div>

        {form.role !== 'admin' ? (
          <div>
            <span className="label">What can this user do?</span>
            <div className="space-y-2 rounded-xl border border-gray-100 p-4">
              {ALL_PERMISSION_KEYS.map((key) => (
                <label key={key} className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={form.permissions[key] === true}
                    onChange={(e) => togglePermission(key, e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-primary-500"
                  />
                  <span>
                    <span className="block text-sm font-medium text-dark-900">
                      {PERMISSION_LABELS[key].label}
                    </span>
                    <span className="block text-xs text-gray-500">
                      {PERMISSION_LABELS[key].description}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </div>
        ) : (
          <p className="rounded-lg bg-primary-50 px-4 py-3 text-sm text-primary-700">
            Administrators automatically have every permission.
          </p>
        )}

        {err ? <p className="error-text">{err}</p> : null}
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="btn border border-gray-200 !py-2 text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn-primary !py-2">
            {saving ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</>
            ) : isEdit ? (
              'Save Changes'
            ) : (
              'Create User'
            )}
          </button>
        </div>
      </form>
    </AdminModal>
  );
}
