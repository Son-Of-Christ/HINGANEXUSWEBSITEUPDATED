import { useEffect, useState } from 'react';
import { Loader2, Plus, ShieldCheck, ShieldOff, UserX, UserCheck, KeyRound, Eye, Trash2, Star, Pencil } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useContent, Spinner, ErrorState, EmptyState } from '@/hooks/useContent';
import { AdminModal, ConfirmDialog, Toolbar, Toggle, ImageUploader } from '@/components/admin/AdminUI';
import { MessageBubble } from '@/baza/components/MessageBubble';
import { Avatar, Stars } from '@/baza/components/bits';
import { signMediaPaths } from '@/baza/api';
import { logActivity, deleteStoredFile } from '@/services/storage';
import { formatDate, getErrorMessage, formatDateTime } from '@/lib/utils';
import { SPECIALIZATIONS } from '@/baza/types';
import type { AgronomistProfile, BazaAccount, BazaConversation, BazaMessage, BazaReview, BazaSettings } from '@/baza/types';

type Tab = 'overview' | 'agronomists' | 'users' | 'conversations' | 'reviews' | 'settings';

interface AdminStats {
  users: number;
  agronomists: number;
  verified_agronomists: number;
  consultations: number;
  messages: number;
  reviews: number;
  avg_rating: number | null;
}

export function AdminBazaPage() {
  const [tab, setTab] = useState<Tab>('overview');

  const tabs: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'agronomists', label: 'Agronomists' },
    { id: 'users', label: 'Farmers' },
    { id: 'conversations', label: 'Conversations' },
    { id: 'reviews', label: 'Reviews' },
    { id: 'settings', label: 'Settings' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-dark-900">BazaAgronome Management</h1>
        <p className="text-sm text-gray-500">
          Register and verify agronomists, manage accounts, review consultations and configure the platform.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              tab === item.id ? 'bg-primary-400 text-white shadow' : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'overview' ? <OverviewTab /> : null}
      {tab === 'agronomists' ? <AgronomistsTab /> : null}
      {tab === 'users' ? <UsersTab /> : null}
      {tab === 'conversations' ? <ConversationsTab /> : null}
      {tab === 'reviews' ? <ReviewsTab /> : null}
      {tab === 'settings' ? <SettingsTab /> : null}
    </div>
  );
}

/* ---------- Overview ---------- */

function OverviewTab() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .rpc('baza_admin_stats')
      .then(({ data, error: err }) => {
        if (err) setError(getErrorMessage(err));
        else setStats(data as unknown as AdminStats);
      });
  }, []);

  if (error) return <ErrorState message={error} />;
  if (!stats) return <Spinner label="Loading statistics…" />;

  const cards = [
    { label: 'Registered users (farmers)', value: stats.users },
    { label: 'Agronomists', value: stats.agronomists, hint: `${stats.verified_agronomists} verified` },
    { label: 'Consultations', value: stats.consultations },
    { label: 'Messages', value: stats.messages },
    { label: 'Reviews', value: stats.reviews },
    { label: 'Average rating', value: stats.avg_rating ? Number(stats.avg_rating).toFixed(2) : '—' },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
      {cards.map((c) => (
        <div key={c.label} className="rounded-2xl border border-gray-100 bg-white p-5">
          <p className="font-display text-3xl font-bold text-dark-900">{c.value}</p>
          <p className="mt-1 text-xs font-medium text-gray-500">{c.label}</p>
          {c.hint ? <p className="text-[11px] text-gray-400">{c.hint}</p> : null}
        </div>
      ))}
    </div>
  );
}

/* ---------- Agronomists ---------- */

const EMPTY_AGRO = {
  email: '',
  password: '',
  full_name: '',
  phone: '',
  location: '',
  title: '',
  qualifications: '',
  experience_years: 0,
  specialization: SPECIALIZATIONS[0],
  bio: '',
  languages: 'Kinyarwanda, English',
  preferred_language: 'en',
  is_verified: true,
  initial_rating: 0,
  initial_rating_count: 0,
};

function AgronomistsTab() {
  const { data: agronomists, loading, error, refetch } = useContent<AgronomistProfile>('agronomist_profiles', {
    order: { column: 'created_at', ascending: false },
  });
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<AgronomistProfile | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<AgronomistProfile | null>(null);
  const [pwFor, setPwFor] = useState<AgronomistProfile | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const filtered = agronomists.filter((a) =>
    [a.full_name, a.specialization].filter(Boolean).some((v) => (v as string).toLowerCase().includes(search.toLowerCase()))
  );

  const setFlags = async (a: AgronomistProfile, patch: { is_verified?: boolean; is_active?: boolean }) => {
    setBusyId(a.id);
    setActionError(null);
    const { error: err } = await supabase.rpc('baza_admin_set_agronomist', {
      p_id: a.id,
      p_verified: patch.is_verified ?? a.is_verified,
      p_active: patch.is_active ?? a.is_active,
    });
    setBusyId(null);
    if (err) {
      setActionError(getErrorMessage(err));
      return;
    }
    await logActivity(patch.is_verified === undefined ? 'Updated' : patch.is_verified ? 'Verified' : 'Unverified', 'agronomist', a.id, {
      name: a.full_name,
      ...patch,
    });
    refetch();
  };

  const remove = async () => {
    if (!deleting) return;
    setBusyId(deleting.id);
    const session = await supabase.auth.getSession();
    const token = session.data.session?.access_token;
    const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/baza-admin/delete-account`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ user_id: deleting.id }),
    });
    const json = await res.json().catch(() => ({ ok: false }));
    setBusyId(null);
    if (!res.ok || !json.ok) {
      setActionError(json.error ?? 'Could not delete this agronomist');
      return;
    }
    await logActivity('Deleted', 'agronomist', deleting.id, { name: deleting.full_name });
    setDeleting(null);
    refetch();
  };

  if (loading) return <Spinner label="Loading agronomists…" />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Toolbar search={search} onSearch={setSearch} placeholder="Search agronomists…" />
        <button onClick={() => setCreating(true)} className="btn-primary !py-2.5">
          <Plus className="h-4 w-4" /> Register Agronomist
        </button>
      </div>
      {actionError ? <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{actionError}</p> : null}

      {agronomists.some((a) => !a.is_verified) ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <p className="font-semibold">
            {agronomists.filter((a) => !a.is_verified).length} agronomist
            {agronomists.filter((a) => !a.is_verified).length === 1 ? '' : 's'} awaiting approval
          </p>
          <p className="mt-0.5 text-xs">
            Self-registered agronomists appear here. Verify them (shield button) to make them visible to farmers.
          </p>
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <EmptyState title="No agronomists yet" description="Register your first agronomist — they will appear on the public directory once verified." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left text-xs uppercase tracking-wide text-gray-400">
                <th className="table-th">Agronomist</th>
                <th className="table-th">Specialization</th>
                <th className="table-th">Rating</th>
                <th className="table-th">Verified</th>
                <th className="table-th">Active</th>
                <th className="table-th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((a) => (
                <tr key={a.id}>
                  <td className="table-td">
                    <span className="flex items-center gap-3">
                      <Avatar name={a.full_name} src={a.avatar_url} size={36} />
                      <span>
                        <span className="block font-medium text-dark-900">{a.full_name}</span>
                        <span className="block text-xs text-gray-400">{a.location ?? ''}</span>
                      </span>
                    </span>
                  </td>
                  <td className="table-td text-xs">{a.specialization}</td>
                  <td className="table-td">
                    {a.rating_count ? (
                      <span className="flex items-center gap-1.5">
                        <Stars value={Number(a.rating_avg)} size={12} />
                        <span className="text-xs text-gray-500">{Number(a.rating_avg).toFixed(1)} ({a.rating_count})</span>
                      </span>
                    ) : (
                      <span className="text-xs text-gray-400">—</span>
                    )}
                  </td>
                  <td className="table-td">
                    <span className={`badge ${a.is_verified ? 'bg-primary-50 text-primary-700' : 'bg-gray-100 text-gray-500'}`}>
                      {a.is_verified ? <ShieldCheck className="h-3.5 w-3.5" /> : <ShieldOff className="h-3.5 w-3.5" />}
                      {a.is_verified ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td className="table-td">
                    <Toggle checked={a.is_active} onChange={(v) => setFlags(a, { is_active: v })} label="" />
                  </td>
                  <td className="table-td">
                    <span className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setFlags(a, { is_verified: !a.is_verified })}
                        disabled={busyId === a.id}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-primary-50 hover:text-primary-600"
                        title={a.is_verified ? 'Remove verification' : 'Verify'}
                      >
                        {busyId === a.id ? <Loader2 className="h-4 w-4 animate-spin" /> : a.is_verified ? <ShieldOff className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
                      </button>
                      <button onClick={() => setEditing(a)} className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-primary-50 hover:text-primary-600" title="Edit profile">
                        <Eye className="h-4 w-4" />
                      </button>
                      <button onClick={() => setPwFor(a)} className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-amber-50 hover:text-amber-600" title="Reset password">
                        <KeyRound className="h-4 w-4" />
                      </button>
                      <button onClick={() => setDeleting(a)} className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600" title="Delete account">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {creating ? (
        <AgronomistCreateForm
          onClose={() => setCreating(false)}
          onSaved={() => {
            setCreating(false);
            refetch();
          }}
        />
      ) : null}

      {editing ? (
        <AgronomistEditForm
          agronomist={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            refetch();
          }}
        />
      ) : null}

      {pwFor ? (
        <PasswordResetForm
          account={{ id: pwFor.id, name: pwFor.full_name }}
          onClose={() => setPwFor(null)}
        />
      ) : null}

      {deleting ? (
        <ConfirmDialog
          title="Delete this agronomist account?"
          message={`${deleting.full_name} and all of their chat media will be permanently removed. This cannot be undone.`}
          onConfirm={remove}
          onCancel={() => setDeleting(null)}
        />
      ) : null}
    </div>
  );
}

async function callBazaAdmin(action: string, body: Record<string, unknown>) {
  const session = await supabase.auth.getSession();
  const token = session.data.session?.access_token;
  const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/baza-admin/${action}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({ ok: false, error: 'Unexpected response' }));
  if (!res.ok || !json.ok) throw new Error(json.error ?? 'Request failed');
  return json;
}

function AgronomistCreateForm({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({ ...EMPTY_AGRO });
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (form.password.length < 8) {
      setErr('Password must be at least 8 characters');
      return;
    }
    setBusy(true);
    try {
      await callBazaAdmin('create-agronomist', {
        ...form,
        avatar_url: avatarUrl,
        initial_rating: form.initial_rating || undefined,
        initial_rating_count: form.initial_rating ? form.initial_rating_count : undefined,
      });
      await logActivity('Created', 'agronomist', null, { name: form.full_name, email: form.email });
      onSaved();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : 'Could not create the agronomist account');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AdminModal title="Register Agronomist" onClose={onClose} wide>
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name *"><input className="input" required maxLength={120} value={form.full_name} onChange={(e) => set('full_name', e.target.value)} /></Field>
          <Field label="Email *"><input className="input" type="email" required value={form.email} onChange={(e) => set('email', e.target.value)} /></Field>
          <Field label="Password *" hint="At least 8 characters — share it with the agronomist.">
            <input className="input" type="text" required minLength={8} value={form.password} onChange={(e) => set('password', e.target.value)} />
          </Field>
          <Field label="Phone"><input className="input" maxLength={40} value={form.phone} onChange={(e) => set('phone', e.target.value)} /></Field>
          <Field label="Location"><input className="input" maxLength={120} value={form.location} onChange={(e) => set('location', e.target.value)} /></Field>
          <Field label="Specialization">
            <select className="input" value={form.specialization} onChange={(e) => set('specialization', e.target.value)}>
              {SPECIALIZATIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Professional title"><input className="input" maxLength={120} value={form.title} onChange={(e) => set('title', e.target.value)} /></Field>
          <Field label="Years of experience"><input className="input" type="number" min={0} max={60} value={form.experience_years} onChange={(e) => set('experience_years', Number(e.target.value))} /></Field>
          <Field label="Languages spoken (comma separated)"><input className="input" value={form.languages} onChange={(e) => set('languages', e.target.value)} /></Field>
          <Field label="Verified immediately">
            <Toggle checked={form.is_verified} onChange={(v) => set('is_verified', v)} label={form.is_verified ? 'Verified' : 'Pending'} />
          </Field>
          <Field label="Starting rating" hint="Optional — only if the agronomist joins with an established track record.">
            <select className="input" value={form.initial_rating} onChange={(e) => set('initial_rating', Number(e.target.value))}>
              <option value={0}>No rating (default)</option>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>{n} star{n === 1 ? '' : 's'}</option>
              ))}
            </select>
          </Field>
          <Field label="Number of ratings">
            <input
              className="input"
              type="number"
              min={0}
              max={500}
              value={form.initial_rating_count}
              onChange={(e) => set('initial_rating_count', Math.max(0, Math.min(500, Number(e.target.value) || 0)))}
              disabled={form.initial_rating === 0}
            />
          </Field>
        </div>
        <Field label="Qualifications"><textarea className="input resize-none" rows={2} maxLength={1000} value={form.qualifications} onChange={(e) => set('qualifications', e.target.value)} /></Field>
        <Field label="Bio"><textarea className="input resize-none" rows={3} maxLength={2000} value={form.bio} onChange={(e) => set('bio', e.target.value)} /></Field>
        <ImageUploader bucket="website-assets" value={avatarUrl} onChange={setAvatarUrl} label="Profile picture (optional)" />
        {err ? <p className="error-text">{err}</p> : null}
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn border border-gray-200 !py-2 text-gray-600 hover:bg-gray-50">Cancel</button>
          <button type="submit" disabled={busy} className="btn-primary !py-2">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Create account
          </button>
        </div>
      </form>
    </AdminModal>
  );
}

function AgronomistEditForm({ agronomist: a, onClose, onSaved }: { agronomist: AgronomistProfile; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    full_name: a.full_name,
    title: a.title ?? '',
    qualifications: a.qualifications ?? '',
    experience_years: a.experience_years,
    specialization: a.specialization,
    location: a.location ?? '',
    bio: a.bio ?? '',
    languages: (a.languages ?? []).join(', '),
    availability: a.availability,
  });
  const [avatarUrl, setAvatarUrl] = useState<string | null>(a.avatar_url);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    const { error: updErr } = await supabase
      .from('agronomist_profiles')
      .update({
        full_name: form.full_name.trim(),
        title: form.title.trim() || null,
        qualifications: form.qualifications.trim() || null,
        experience_years: Math.max(0, Math.min(60, Number(form.experience_years) || 0)),
        specialization: form.specialization,
        location: form.location.trim() || null,
        bio: form.bio.trim() || null,
        languages: form.languages.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 10),
        availability: form.availability,
        avatar_url: avatarUrl,
      })
      .eq('id', a.id);
    setBusy(false);
    if (updErr) {
      setErr(getErrorMessage(updErr));
      return;
    }
    await logActivity('Updated', 'agronomist profile', a.id, { name: form.full_name });
    onSaved();
  };

  return (
    <AdminModal title={`Edit — ${a.full_name}`} onClose={onClose} wide>
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name"><input className="input" required maxLength={120} value={form.full_name} onChange={(e) => set('full_name', e.target.value)} /></Field>
          <Field label="Professional title"><input className="input" maxLength={120} value={form.title} onChange={(e) => set('title', e.target.value)} /></Field>
          <Field label="Specialization">
            <select className="input" value={form.specialization} onChange={(e) => set('specialization', e.target.value)}>
              {SPECIALIZATIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Years of experience"><input className="input" type="number" min={0} max={60} value={form.experience_years} onChange={(e) => set('experience_years', Number(e.target.value))} /></Field>
          <Field label="Location"><input className="input" maxLength={120} value={form.location} onChange={(e) => set('location', e.target.value)} /></Field>
          <Field label="Availability">
            <select className="input" value={form.availability} onChange={(e) => set('availability', e.target.value as typeof form.availability)}>
              <option value="available">Available</option>
              <option value="busy">Busy</option>
              <option value="offline">Offline</option>
            </select>
          </Field>
          <div className="sm:col-span-2">
            <Field label="Languages spoken (comma separated)"><input className="input" value={form.languages} onChange={(e) => set('languages', e.target.value)} /></Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Qualifications"><textarea className="input resize-none" rows={2} maxLength={1000} value={form.qualifications} onChange={(e) => set('qualifications', e.target.value)} /></Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Bio"><textarea className="input resize-none" rows={3} maxLength={2000} value={form.bio} onChange={(e) => set('bio', e.target.value)} /></Field>
          </div>
        </div>
        <ImageUploader bucket="website-assets" value={avatarUrl} onChange={setAvatarUrl} label="Profile picture" />
        {err ? <p className="error-text">{err}</p> : null}
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn border border-gray-200 !py-2 text-gray-600 hover:bg-gray-50">Cancel</button>
          <button type="submit" disabled={busy} className="btn-primary !py-2">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Save changes
          </button>
        </div>
      </form>
    </AdminModal>
  );
}

function PasswordResetForm({ account, onClose }: { account: { id: string; name: string }; onClose: () => void }) {
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (password.length < 8) {
      setErr('Password must be at least 8 characters');
      return;
    }
    setBusy(true);
    try {
      await callBazaAdmin('reset-password', { user_id: account.id, password });
      await logActivity('Reset password', 'baza account', account.id, { name: account.name });
      setDone(true);
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : 'Could not reset the password');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AdminModal title={`Reset password — ${account.name}`} onClose={onClose}>
      {done ? (
        <div className="py-4 text-center">
          <UserCheck className="mx-auto h-10 w-10 text-primary-500" />
          <p className="mt-3 text-sm text-gray-600">Password updated. Share the new password with {account.name}.</p>
          <button onClick={onClose} className="btn-primary mt-5 !py-2">Done</button>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <Field label="New password" hint="At least 8 characters.">
            <input className="input" type="text" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          {err ? <p className="error-text">{err}</p> : null}
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} className="btn border border-gray-200 !py-2 text-gray-600 hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={busy} className="btn-primary !py-2">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />} Reset password
            </button>
          </div>
        </form>
      )}
    </AdminModal>
  );
}

/* ---------- Farmers ---------- */

function UsersTab() {
  const { data: users, loading, error, refetch } = useContent<BazaAccount>('baza_accounts', {
    filters: { account_type: 'farmer' },
    order: { column: 'created_at', ascending: false },
  });
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState<BazaAccount | null>(null);
  const [editing, setEditing] = useState<BazaAccount | null>(null);
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const filtered = users.filter((u) =>
    [u.full_name, u.email, u.phone, u.location].filter(Boolean).some((v) => (v as string).toLowerCase().includes(search.toLowerCase()))
  );

  const setActive = async (u: BazaAccount, is_active: boolean) => {
    setBusyId(u.id);
    setActionError(null);
    const { error: err } = await supabase.rpc('baza_admin_set_account_active', { p_id: u.id, p_active: is_active });
    setBusyId(null);
    if (err) {
      setActionError(getErrorMessage(err));
      return;
    }
    await logActivity(is_active ? 'Activated' : 'Deactivated', 'baza user', u.id, { name: u.full_name });
    refetch();
  };

  const remove = async () => {
    if (!deleting) return;
    setBusyId(deleting.id);
    try {
      // Remove the profile picture from storage first (best effort), then the account
      // (the server function removes chat media and cascades the DB rows).
      if (deleting.avatar_url) {
        const { error: avatarErr } = await supabase.rpc('baza_admin_delete_avatar', { p_url: deleting.avatar_url });
        if (avatarErr) await deleteStoredFile(deleting.avatar_url);
      }
      await callBazaAdmin('delete-account', { user_id: deleting.id });
      await logActivity('Deleted', 'baza farmer', deleting.id, { name: deleting.full_name });
      setDeleting(null);
      refetch();
    } catch (e2) {
      setActionError(e2 instanceof Error ? e2.message : 'Could not delete this account');
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <Spinner label="Loading farmers…" />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Toolbar search={search} onSearch={setSearch} placeholder="Search farmers…" />
        <div className="flex items-center gap-3">
          <span className="badge bg-primary-50 text-primary-700">{users.length} registered</span>
          <button onClick={() => setCreating(true)} className="btn-primary !py-2.5">
            <Plus className="h-4 w-4" /> Add Farmer
          </button>
        </div>
      </div>
      {actionError ? <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{actionError}</p> : null}
      {filtered.length === 0 ? (
        <EmptyState title="No farmer accounts yet" description="Farmers who register through BazaAgronome will appear here." />
      ) : (  <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left text-xs uppercase tracking-wide text-gray-400">
                <th className="table-th">User</th>
                <th className="table-th">Location</th>
                <th className="table-th">Language</th>
                <th className="table-th">Joined</th>
                <th className="table-th">Active</th>
                <th className="table-th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((u) => (
                <tr key={u.id}>
                  <td className="table-td">
                    <span className="flex items-center gap-3">
                      <Avatar name={u.full_name} src={u.avatar_url} size={36} />
                      <span>
                        <span className="block font-medium text-dark-900">{u.full_name}</span>
                        <span className="block text-xs text-gray-400">{u.email}</span>
                      </span>
                    </span>
                  </td>
                  <td className="table-td text-xs">{u.location ?? '—'}</td>
                  <td className="table-td text-xs uppercase">{u.preferred_language}</td>
                  <td className="table-td text-xs">{formatDate(u.created_at)}</td>
                  <td className="table-td">
                    <Toggle checked={u.is_active} onChange={(v) => setActive(u, v)} label="" />
                  </td>
                  <td className="table-td">
                    <span className="flex items-center justify-end gap-1">
                      <button onClick={() => setEditing(u)} className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-primary-50 hover:text-primary-600" title="Edit farmer">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleting(u)}
                        disabled={busyId === u.id}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600"
                        title="Delete account"
                      >
                        {busyId === u.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserX className="h-4 w-4" />}
                      </button>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing ? (
        <FarmerEditForm
          farmer={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            refetch();
          }}
        />
      ) : null}

      {creating ? (
        <FarmerCreateForm
          onClose={() => setCreating(false)}
          onSaved={() => {
            setCreating(false);
            refetch();
          }}
        />
      ) : null}

      {deleting ? (
        <ConfirmDialog
          title="Delete this farmer account?"
          message={`${deleting.full_name}, their conversations, chat media and profile picture will be permanently removed. This cannot be undone.`}
          onConfirm={remove}
          onCancel={() => setDeleting(null)}
        />
      ) : null}
    </div>
  );
}

function FarmerEditForm({ farmer: u, onClose, onSaved }: { farmer: BazaAccount; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    full_name: u.full_name,
    phone: u.phone ?? '',
    location: u.location ?? '',
    preferred_language: u.preferred_language,
  });
  const [avatarUrl, setAvatarUrl] = useState<string | null>(u.avatar_url);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    const { error: updErr } = await supabase
      .from('baza_accounts')
      .update({
        full_name: form.full_name.trim(),
        phone: form.phone.trim() || null,
        location: form.location.trim() || null,
        preferred_language: form.preferred_language,
        avatar_url: avatarUrl,
      })
      .eq('id', u.id);
    setBusy(false);
    if (updErr) {
      setErr(getErrorMessage(updErr));
      return;
    }
    await logActivity('Updated', 'baza farmer', u.id, { name: form.full_name });
    onSaved();
  };

  return (
    <AdminModal title={`Edit — ${u.full_name}`} onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Full name *"><input className="input" required maxLength={120} value={form.full_name} onChange={(e) => set('full_name', e.target.value)} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Phone"><input className="input" maxLength={40} value={form.phone} onChange={(e) => set('phone', e.target.value)} /></Field>
          <Field label="Location"><input className="input" maxLength={120} value={form.location} onChange={(e) => set('location', e.target.value)} /></Field>
        </div>
        <Field label="Preferred language">
          <select className="input" value={form.preferred_language} onChange={(e) => set('preferred_language', e.target.value as BazaAccount['preferred_language'])}>
            <option value="en">English</option>
            <option value="rw">Kinyarwanda</option>
            <option value="fr">Français</option>
            <option value="sw">Kiswahili</option>
          </select>
        </Field>
        <ImageUploader bucket="website-assets" value={avatarUrl} onChange={setAvatarUrl} label="Profile picture" />
        {err ? <p className="error-text">{err}</p> : null}
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn border border-gray-200 !py-2 text-gray-600 hover:bg-gray-50">Cancel</button>
          <button type="submit" disabled={busy} className="btn-primary !py-2">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Save changes
          </button>
        </div>
      </form>
    </AdminModal>
  );
}

function FarmerCreateForm({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({ email: '', password: '', full_name: '', phone: '', location: '', preferred_language: 'en' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (form.password.length < 8) {
      setErr('Password must be at least 8 characters');
      return;
    }
    setBusy(true);
    try {
      const { data, error: rpcErr } = await supabase.rpc('baza_admin_create_farmer', {
        p_email: form.email.trim(),
        p_password: form.password,
        p_full_name: form.full_name.trim(),
        p_phone: form.phone.trim() || null,
        p_location: form.location.trim() || null,
        p_preferred_language: form.preferred_language,
      });
      if (rpcErr) throw rpcErr;
      await logActivity('Created', 'baza farmer', (data as string) ?? null, { name: form.full_name, email: form.email });
      onSaved();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : 'Could not create the farmer account');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AdminModal title="Add Farmer Account" onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name *"><input className="input" required maxLength={120} value={form.full_name} onChange={(e) => set('full_name', e.target.value)} /></Field>
          <Field label="Email *"><input className="input" type="email" required value={form.email} onChange={(e) => set('email', e.target.value)} /></Field>
          <Field label="Password *" hint="At least 8 characters — share it with the farmer.">
            <input className="input" type="text" required minLength={8} value={form.password} onChange={(e) => set('password', e.target.value)} />
          </Field>
          <Field label="Phone"><input className="input" maxLength={40} value={form.phone} onChange={(e) => set('phone', e.target.value)} /></Field>
          <Field label="Location"><input className="input" maxLength={120} value={form.location} onChange={(e) => set('location', e.target.value)} /></Field>
          <Field label="Preferred language">
            <select className="input" value={form.preferred_language} onChange={(e) => set('preferred_language', e.target.value)}>
              <option value="en">English</option>
              <option value="rw">Kinyarwanda</option>
              <option value="fr">Français</option>
              <option value="sw">Kiswahili</option>
            </select>
          </Field>
        </div>
        {err ? <p className="error-text">{err}</p> : null}
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn border border-gray-200 !py-2 text-gray-600 hover:bg-gray-50">Cancel</button>
          <button type="submit" disabled={busy} className="btn-primary !py-2">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Create account
          </button>
        </div>
      </form>
    </AdminModal>
  );
}

/* ---------- Conversations ---------- */

function ConversationsTab() {
  const { data: convs, loading, error, refetch } = useContent<BazaConversation>('baza_conversations', {
    order: { column: 'last_message_at', ascending: false },
  });
  const [search, setSearch] = useState('');
  const [accounts, setAccounts] = useState<Map<string, BazaAccount>>(new Map());
  const [openId, setOpenId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<BazaConversation | null>(null);
  const [busyDelete, setBusyDelete] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const removeConversation = async () => {
    if (!deleting) return;
    setBusyDelete(true);
    setDeleteError(null);
    // Remove stored media through the Storage API first (photos / voice notes),
    // then delete the conversation row (messages cascade in the database).
    const { data: files } = await supabase.storage.from('baza-media').list(deleting.id, { limit: 1000 });
    if (files && files.length > 0) {
      const { error: storageErr } = await supabase.storage
        .from('baza-media')
        .remove(files.map((f) => `${deleting.id}/${f.name}`));
      if (storageErr) {
        setBusyDelete(false);
        setDeleteError(storageErr.message);
        return;
      }
    }
    const { error: err } = await supabase.rpc('baza_admin_delete_conversation', { p_conversation: deleting.id });
    setBusyDelete(false);
    if (err) {
      setDeleteError(getErrorMessage(err));
      return;
    }
    await logActivity('Deleted', 'baza conversation', deleting.id, {
      farmer: nameOf(deleting.farmer_id),
      agronomist: nameOf(deleting.agronomist_id),
    });
    setDeleting(null);
    refetch();
  };

  useEffect(() => {
    supabase
      .from('baza_accounts')
      .select('id, full_name, avatar_url, email')
      .then(({ data }) => {
        const map = new Map<string, BazaAccount>();
        for (const a of (data as BazaAccount[]) ?? []) map.set(a.id, a);
        setAccounts(map);
      });
  }, []);

  const nameOf = (id: string) => accounts.get(id)?.full_name ?? '…';
  const filtered = convs.filter((c) => {
    const hay = `${nameOf(c.farmer_id)} ${nameOf(c.agronomist_id)}`.toLowerCase();
    return hay.includes(search.toLowerCase());
  });

  if (loading || accounts.size === 0) return <Spinner label="Loading conversations…" />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-5">
      <Toolbar search={search} onSearch={setSearch} placeholder="Search by farmer or agronomist…" />
      {filtered.length === 0 ? (
        <EmptyState title="No conversations yet" description="Chats between farmers and agronomists will appear here." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left text-xs uppercase tracking-wide text-gray-400">
                <th className="table-th">Farmer</th>
                <th className="table-th">Agronomist</th>
                <th className="table-th">Last activity</th>
                <th className="table-th">Messages</th>
                <th className="table-th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td className="table-td font-medium text-dark-900">{nameOf(c.farmer_id)}</td>
                  <td className="table-td font-medium text-dark-900">{nameOf(c.agronomist_id)}</td>
                  <td className="table-td text-xs">{formatDateTime(c.last_message_at)}</td>
                  <td className="table-td text-xs">
                    {c.farmer_unread + c.agronomist_unread > 0 ? (
                      <span className="badge bg-primary-50 text-primary-700">{c.farmer_unread + c.agronomist_unread} unread</span>
                    ) : (
                      <span className="text-gray-400">all read</span>
                    )}
                  </td>
                  <td className="table-td text-right">
                    <span className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => {
                          setOpenId(c.id);
                          logActivity('Viewed conversation', 'baza conversation', c.id, {
                            farmer: nameOf(c.farmer_id),
                            agronomist: nameOf(c.agronomist_id),
                          });
                        }}
                        className="btn border border-gray-200 !py-1.5 text-xs text-gray-600 hover:bg-gray-50"
                      >
                        <Eye className="h-3.5 w-3.5" /> View
                      </button>
                      <button
                        onClick={() => setDeleting(c)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600"
                        title="Delete conversation"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {openId ? <ConversationViewer conversationId={openId} accounts={accounts} onClose={() => setOpenId(null)} /> : null}

      {deleteError ? <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{deleteError}</p> : null}
      {deleting ? (
        <ConfirmDialog
          title="Delete this conversation?"
          message={`All messages, photos and voice notes between ${nameOf(deleting.farmer_id)} and ${nameOf(deleting.agronomist_id)} will be permanently removed, including the stored media files. This cannot be undone.`}
          onConfirm={removeConversation}
          onCancel={() => setDeleting(null)}
          busy={busyDelete}
        />
      ) : null}
    </div>
  );
}

function ConversationViewer({
  conversationId,
  accounts,
  onClose,
}: {
  conversationId: string;
  accounts: Map<string, BazaAccount>;
  onClose: () => void;
}) {
  const [messages, setMessages] = useState<BazaMessage[] | null>(null);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from('baza_messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true })
      .then(({ data, error: err }) => {
        if (err) setError(getErrorMessage(err));
        else setMessages((data as BazaMessage[]) ?? []);
      });
  }, [conversationId]);

  useEffect(() => {
    const paths = (messages ?? []).map((m) => m.media_path).filter((p): p is string => Boolean(p));
    if (paths.length === 0) return;
    signMediaPaths(paths).then(setUrls).catch(() => undefined);
  }, [messages]);

  return (
    <AdminModal title="Conversation (confidential — view is logged)" onClose={onClose} wide>
      <div className="max-h-[65vh] space-y-3 overflow-y-auto rounded-xl bg-[#EEF3EF] p-4">
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        {messages === null ? <Loader2 className="mx-auto h-6 w-6 animate-spin text-primary-400" /> : null}
        {messages !== null && messages.length === 0 ? <p className="py-8 text-center text-sm text-gray-500">No messages.</p> : null}
        {messages?.map((m) => (
          <MessageBubble
            key={m.id}
            message={m}
            mine={false}
            mediaUrl={m.media_path ? urls[m.media_path] : undefined}
            senderName={accounts.get(m.sender_id)?.full_name ?? 'Unknown'}
            senderAvatar={accounts.get(m.sender_id)?.avatar_url ?? null}
            showSender
          />
        ))}
      </div>
    </AdminModal>
  );
}

/* ---------- Reviews ---------- */

function ReviewsTab() {
  const { data: reviews, loading, error, refetch } = useContent<BazaReview>('baza_reviews', {
    order: { column: 'created_at', ascending: false },
  });
  const [deleting, setDeleting] = useState<BazaReview | null>(null);

  const remove = async () => {
    if (!deleting) return;
    const { error: err } = await supabase.from('baza_reviews').delete().eq('id', deleting.id);
    if (!err) {
      await logActivity('Deleted', 'baza review', deleting.id, { rating: deleting.rating });
      setDeleting(null);
      refetch();
    }
  };

  if (loading) return <Spinner label="Loading reviews…" />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-5">
      {reviews.length === 0 ? (
        <EmptyState
          icon={<Star className="h-10 w-10" />}
          title="No reviews yet"
          description="Ratings left by farmers after consultations will appear here."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((r) => (
            <div key={r.id} className="card flex flex-col p-5">
              <div className="flex items-center justify-between">
                <Stars value={r.rating} />
                <button
                  onClick={() => setDeleting(r)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600"
                  title="Delete review"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              {r.comment ? <p className="mt-2 text-sm text-gray-700">{r.comment}</p> : null}
              <p className="mt-2 text-xs text-gray-400">
                {r.reviewer_name ?? 'Anonymous'} · {formatDate(r.created_at)}
              </p>
            </div>
          ))}
        </div>
      )}
      {deleting ? (
        <ConfirmDialog
          title="Delete this review?"
          message="The agronomist's average rating will be recalculated."
          onConfirm={remove}
          onCancel={() => setDeleting(null)}
        />
      ) : null}
    </div>
  );
}

/* ---------- Settings ---------- */

function SettingsTab() {
  const { data: settings, loading, refetch } = useContent<BazaSettings>('baza_settings', {});
  const [brandName, setBrandName] = useState('');
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [aboutText, setAboutText] = useState('');
  const [widgetEnabled, setWidgetEnabled] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [loadedId, setLoadedId] = useState<number | null>(null);

  const current = settings[0];
  useEffect(() => {
    if (!current || loadedId === current.id) return;
    setLoadedId(current.id);
    setBrandName(current.brand_name ?? 'BazaAgronome');
    setLogoUrl(current.logo_url);
    setAboutText(current.about_text ?? '');
    setWidgetEnabled(current.widget_enabled);
    setEmailNotifications(current.email_notifications);
  }, [current, loadedId]);

  if (loading) return <Spinner label="Loading settings…" />;

  const save = async () => {
    setErr(null);
    setBusy(true);
    const { error: updErr } = await supabase
      .from('baza_settings')
      .update({
        brand_name: brandName.trim() || null,
        logo_url: logoUrl,
        about_text: aboutText.trim() || null,
        widget_enabled: widgetEnabled,
        email_notifications: emailNotifications,
        updated_at: new Date().toISOString(),
      })
      .eq('id', 1);
    setBusy(false);
    if (updErr) {
      setErr(getErrorMessage(updErr));
      return;
    }
    await logActivity('Updated', 'baza settings', '1', {});
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
    refetch();
  };

  return (
    <div className="max-w-2xl space-y-6 rounded-2xl border border-gray-100 bg-white p-6">
      <div>
        <label htmlFor="baza-brand" className="label">Service name (shown everywhere the service is named)</label>
        <input
          id="baza-brand"
          className="input"
          required
          maxLength={40}
          value={brandName}
          onChange={(e) => setBrandName(e.target.value)}
          placeholder="BazaAgronome"
        />
        <span className="mt-1 block text-xs text-gray-400">
          Change this to rename the service (e.g. BazaAgro). It updates the floating button, landing page,
          login screens, dashboards and emails on the next page load. Leave empty to restore the default name.
        </span>
      </div>
      <ImageUploader bucket="website-assets" value={logoUrl} onChange={setLogoUrl} label="Service logo (shown on the homepage button and dashboards)" />
      <Toggle checked={widgetEnabled} onChange={setWidgetEnabled} label="Show the floating service button on the homepage" />
      <Toggle checked={emailNotifications} onChange={setEmailNotifications} label="Send email notifications for new messages" />
      <div>
        <label htmlFor="baza-about" className="label">About text (shown on the public page)</label>
        <textarea
          id="baza-about"
          rows={5}
          className="input resize-y"
          maxLength={2000}
          value={aboutText}
          onChange={(e) => setAboutText(e.target.value)}
          placeholder="Leave empty to use the default text."
        />
      </div>
      {err ? <p className="error-text">{err}</p> : null}
      <div className="flex items-center justify-end gap-3">
        {saved ? <span className="text-sm font-medium text-primary-600">Saved</span> : null}
        <button onClick={save} disabled={busy} className="btn-primary !py-2">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Save settings
        </button>
      </div>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-gray-400">{hint}</span> : null}
    </label>
  );
}
