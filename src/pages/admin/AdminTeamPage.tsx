import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Loader2, Plus, Pencil, Trash2, Eye, EyeOff, Users as UsersIcon, Crown } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useContent, Spinner, ErrorState, EmptyState } from '@/hooks/useContent';
import { AdminModal, ConfirmDialog, ImageUploader, Toolbar, Toggle } from '@/components/admin/AdminUI';
import { logActivity, deleteStoredFile } from '@/services/storage';
import { getErrorMessage, cn } from '@/lib/utils';
import type { TeamMember } from '@/lib/types';

interface TeamFormValues {
  name: string;
  position: string;
  bio: string;
  email: string;
  phone: string;
}

export function AdminTeamPage() {
  const { data: members, loading, error } = useContent<TeamMember>('team_members', {
    order: { column: 'tier', ascending: true },
  });
  const [rows, setRows] = useState<TeamMember[]>([]);
  useEffect(() => setRows(members), [members]);

  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState<'all' | 'leadership' | 'team'>('all');
  const [editing, setEditing] = useState<TeamMember | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<TeamMember | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const filtered = rows
    .filter((m) => m.name.toLowerCase().includes(search.toLowerCase()))
    .filter((m) =>
      tierFilter === 'all'
        ? true
        : tierFilter === 'leadership'
          ? m.tier <= 2
          : m.tier > 2
    );

  const togglePublished = async (member: TeamMember) => {
    setActionError(null);
    const { error: err } = await supabase
      .from('team_members')
      .update({ is_published: !member.is_published })
      .eq('id', member.id);
    if (err) {
      setActionError(getErrorMessage(err));
      return;
    }
    setRows((r) => r.map((x) => (x.id === member.id ? { ...x, is_published: !x.is_published } : x)));
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    const { error: err } = await supabase.from('team_members').delete().eq('id', deleting.id);
    setBusy(false);
    if (err) {
      setActionError(getErrorMessage(err));
      setDeleting(null);
      return;
    }
    await logActivity('Deleted', 'team member', deleting.id, { name: deleting.name });
    await deleteStoredFile(deleting.image_url);
    setRows((r) => r.filter((x) => x.id !== deleting.id));
    setDeleting(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-dark-900">Team Structure</h1>
          <p className="text-sm text-gray-500">
            Manage team members shown in hierarchy on the About page, with photo, position, email and telephone.
          </p>
        </div>
        <button onClick={() => setCreating(true)} className="btn-primary !py-2.5">
          <Plus className="h-4 w-4" /> New Member
        </button>
      </div>

      <Toolbar search={search} onSearch={setSearch} placeholder="Search team members…">
        <select
          value={tierFilter}
          onChange={(e) => setTierFilter(e.target.value as typeof tierFilter)}
          className="input !w-48"
          aria-label="Filter by hierarchy level"
        >
          <option value="all">All levels</option>
          <option value="leadership">Leadership (tier 1–2)</option>
          <option value="team">Management & Operations</option>
        </select>
      </Toolbar>

      {actionError && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{actionError}</p>
      )}

      {loading ? (
        <Spinner label="Loading team…" />
      ) : error ? (
        <ErrorState message={error} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<UsersIcon className="h-10 w-10" />}
          title={search ? 'No matches found' : 'No team members yet'}
          description={search ? 'Try a different search.' : 'Add your first team member.'}
        />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[680px]">
            <thead className="border-b border-gray-100 bg-gray-50">
              <tr>
                <th className="table-th">Member</th>
                <th className="table-th">Contact</th>
                <th className="table-th">Hierarchy</th>
                <th className="table-th">Status</th>
                <th className="table-th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((member) => (
                <tr key={member.id} className="hover:bg-gray-50/60">
                  <td className="table-td">
                    <div className="flex items-center gap-3">
                      {member.image_url ? (
                        <img src={member.image_url} alt="" className="h-11 w-11 rounded-full object-cover" />
                      ) : (
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-50 text-sm font-bold text-primary-500">
                          {member.name.slice(0, 1).toUpperCase()}
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="max-w-xs truncate font-semibold">{member.name}</p>
                        <p className="truncate text-xs text-gray-400">{member.position}</p>
                      </div>
                    </div>
                  </td>
                  <td className="table-td">
                    <p className="max-w-[200px] truncate text-xs text-gray-600">{member.email ?? '—'}</p>
                    <p className="max-w-[200px] truncate text-xs text-gray-400">{member.phone ?? ''}</p>
                  </td>
                  <td className="table-td">
                    <span
                      className={cn(
                        'badge',
                        member.tier <= 2
                          ? 'bg-primary-50 text-primary-700'
                          : 'bg-gray-100 text-gray-500'
                      )}
                    >
                      {member.tier <= 2 ? <Crown className="h-3 w-3" /> : null}
                      Tier {member.tier}
                    </span>
                  </td>
                  <td className="table-td">
                    <button
                      onClick={() => togglePublished(member)}
                      className={`badge ${member.is_published ? 'bg-primary-50 text-primary-700' : 'bg-gray-100 text-gray-500'}`}
                    >
                      {member.is_published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                      {member.is_published ? 'Published' : 'Hidden'}
                    </button>
                  </td>
                  <td className="table-td">
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => setEditing(member)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-primary-50 hover:text-primary-600"
                        aria-label={`Edit ${member.name}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleting(member)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600"
                        aria-label={`Delete ${member.name}`}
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

      {(creating || editing) && (
        <MemberFormModal
          existing={editing}
          onClose={() => {
            setCreating(false);
            setEditing(null);
          }}
          onSaved={(saved) => {
            setRows((r) => {
              const exists = r.some((x) => x.id === saved.id);
              return exists ? r.map((x) => (x.id === saved.id ? saved : x)) : [...r, saved];
            });
            setCreating(false);
            setEditing(null);
          }}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete team member"
          message={`Remove ${deleting.name} from the website team page? This cannot be undone.`}
          busy={busy}
          onCancel={() => setDeleting(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}

function MemberFormModal({
  existing,
  onClose,
  onSaved,
}: {
  existing: TeamMember | null;
  onClose: () => void;
  onSaved: (m: TeamMember) => void;
}) {
  const [imageUrl, setImageUrl] = useState<string | null>(existing?.image_url ?? null);
  const [isPublished, setIsPublished] = useState(existing?.is_published ?? false);
  const [tier, setTier] = useState(existing?.tier ?? 3);
  const [sortOrder, setSortOrder] = useState(existing?.sort_order ?? 0);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TeamFormValues>({
    defaultValues: {
      name: existing?.name ?? '',
      position: existing?.position ?? '',
      bio: existing?.bio ?? '',
      email: existing?.email ?? '',
      phone: existing?.phone ?? '',
    },
  });

  const onSubmit = async (values: TeamFormValues) => {
    setServerError(null);
    const payload = {
      name: values.name,
      position: values.position,
      bio: values.bio || null,
      email: values.email || null,
      phone: values.phone || null,
      tier,
      image_url: imageUrl,
      sort_order: sortOrder,
      is_published: isPublished,
    };
    const { data: saved, error: err } = existing
      ? await supabase.from('team_members').update(payload).eq('id', existing.id).select().single()
      : await supabase.from('team_members').insert(payload).select().single();
    if (err || !saved) {
      setServerError(err ? getErrorMessage(err) : 'Save failed. Please try again.');
      return;
    }
    await logActivity(existing ? 'Updated' : 'Created', 'team member', saved.id, { name: saved.name });
    onSaved(saved as TeamMember);
  };

  return (
    <AdminModal title={existing ? 'Edit Team Member' : 'New Team Member'} onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div>
          <label htmlFor="t-name" className="label">Full Name *</label>
          <input id="t-name" className="input" {...register('name', { required: 'Name is required' })} />
          {errors.name && <p className="error-text">{errors.name.message}</p>}
        </div>
        <div>
          <label htmlFor="t-position" className="label">Position / Title *</label>
          <input id="t-position" className="input" placeholder="e.g. Chief Executive Officer" {...register('position', { required: 'Position is required' })} />
          {errors.position && <p className="error-text">{errors.position.message}</p>}
        </div>
        <div>
          <label htmlFor="t-bio" className="label">Short Biography</label>
          <textarea id="t-bio" rows={4} className="input resize-y" {...register('bio')} />
        </div>
        <div>
          <label htmlFor="t-email" className="label">Email</label>
          <input id="t-email" type="email" className="input" placeholder="name@hinganexus.com" {...register('email')} />
        </div>
        <div>
          <label htmlFor="t-phone" className="label">Telephone</label>
          <input id="t-phone" type="tel" className="input" placeholder="+250 …" {...register('phone')} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="t-tier" className="label">Hierarchy Level (1 = highest)</label>
            <select
              id="t-tier"
              className="input"
              value={tier}
              onChange={(e) => setTier(Number(e.target.value))}
            >
              <option value={1}>1 — Chairperson / Board</option>
              <option value={2}>2 — Executive (CEO, Director)</option>
              <option value={3}>3 — Management</option>
              <option value={4}>4 — Coordinator / Officer</option>
              <option value={5}>5 — Team Member</option>
              <option value={99}>99 — Uncategorized</option>
            </select>
            <p className="mt-1 text-xs text-gray-400">
              Members appear on the website ordered by level; tiers 1–2 are shown as Leadership.
            </p>
          </div>
          <div>
            <label htmlFor="t-order" className="label">Order Within Level</label>
            <input
              id="t-order"
              type="number"
              className="input"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
            />
          </div>
        </div>
        <Toggle checked={isPublished} onChange={setIsPublished} label="Visible on website" />
        <ImageUploader
          bucket="website-assets"
          value={imageUrl}
          onChange={setImageUrl}
          label="Photo"
        />
        {serverError && (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{serverError}</p>
        )}
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn border border-gray-200 !py-2.5 text-gray-600 hover:bg-gray-50">Cancel</button>
          <button type="submit" disabled={isSubmitting} className="btn-primary !py-2.5">
            {isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : existing ? 'Save Changes' : 'Add Member'}
          </button>
        </div>
      </form>
    </AdminModal>
  );
}
