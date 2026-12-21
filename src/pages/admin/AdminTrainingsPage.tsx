import { useState } from 'react';
import { Plus, Loader2, Pencil, Trash2 } from 'lucide-react';
import { useContent, Spinner, ErrorState, EmptyState } from '@/hooks/useContent';
import { AdminModal, ConfirmDialog, Toolbar, Toggle } from '@/components/admin/AdminUI';
import { ImageUploader } from '@/components/admin/AdminUI';
import { supabase } from '@/lib/supabase';
import { logActivity } from '@/services/storage';
import { getErrorMessage } from '@/lib/utils';
import { TRAINING_CATEGORIES } from '@/lib/constants';
import type { TrainingProgram } from '@/lib/types';

const EMPTY_PROGRAM = {
  title: '',
  category: 'Agriculture Training' as string,
  description: '',
};

export function AdminTrainingsPage() {
  const { data: programs, loading, error, refetch } = useContent<TrainingProgram>(
    'training_programs',
    { order: { column: 'sort_order', ascending: true } }
  );
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Partial<TrainingProgram> | null>(null);
  const [deleting, setDeleting] = useState<TrainingProgram | null>(null);

  const filtered = programs.filter(
    (p) =>
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  const setVisibility = async (program: TrainingProgram, is_visible: boolean) => {
    const { error: err } = await supabase
      .from('training_programs')
      .update({ is_visible })
      .eq('id', program.id);
    if (!err) {
      await logActivity(is_visible ? 'Published' : 'Hid', 'training program', program.id, {
        title: program.title,
      });
      refetch();
    }
  };

  const remove = async () => {
    if (!deleting) return;
    const { error: err } = await supabase.from('training_programs').delete().eq('id', deleting.id);
    if (!err) {
      await logActivity('Deleted', 'training program', deleting.id, { title: deleting.title });
      setDeleting(null);
      refetch();
    }
  };

  if (loading) return <Spinner label="Loading training programs…" />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-dark-900">Trainings & Internships</h1>
          <p className="text-sm text-gray-500">
            Manage the training programs shown on the Trainings & Internships page — e.g. Agriculture
            Training and IoT Training in Agriculture. Showing any program also shows the page link in
            the website menu.
          </p>
        </div>
        <button onClick={() => setEditing(EMPTY_PROGRAM)} className="btn-primary !py-2.5">
          <Plus className="h-4 w-4" /> Add Training
        </button>
      </div>

      <Toolbar search={search} onSearch={setSearch} placeholder="Search programs…" />

      {filtered.length === 0 ? (
        <EmptyState
          title="No training programs yet"
          description="Add your first training program — it will appear on the public Trainings & Internships page."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((program) => (
            <article key={program.id} className="card flex gap-4 p-5">
              {program.image_url ? (
                <img
                  src={program.image_url}
                  alt={program.title}
                  className="h-24 w-36 shrink-0 rounded-lg object-cover"
                />
              ) : (
                <div className="h-24 w-36 shrink-0 rounded-lg bg-gray-100" />
              )}
              <div className="flex flex-1 flex-col">
                <span className="badge w-fit bg-primary-50 text-primary-700">{program.category}</span>
                <h2 className="mt-2 font-display text-base font-bold text-dark-900">{program.title}</h2>
                <p className="mt-1 line-clamp-2 flex-1 text-xs text-gray-500">{program.description}</p>
                <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
                  <Toggle
                    checked={program.is_visible}
                    onChange={(v) => setVisibility(program, v)}
                    label={program.is_visible ? 'Shown' : 'Hidden'}
                  />
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setEditing(program)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-primary-50 hover:text-primary-600"
                      title="Edit program"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setDeleting(program)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600"
                      title="Delete program"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {editing ? (
        <TrainingForm
          initial={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            refetch();
          }}
        />
      ) : null}

      {deleting ? (
        <ConfirmDialog
          title="Delete this training program?"
          message={`"${deleting.title}" will be removed from the website. The photo file will also be deleted from storage.`}
          onConfirm={remove}
          onCancel={() => setDeleting(null)}
        />
      ) : null}
    </div>
  );
}

function TrainingForm({
  initial,
  onClose,
  onSaved,
}: {
  initial: Partial<TrainingProgram>;
  onClose: () => void;
  onSaved: () => void;
}) {
  const isEdit = Boolean(initial.id);
  const [form, setForm] = useState({
    title: initial.title ?? '',
    category: initial.category ?? 'Agriculture Training',
    description: initial.description ?? '',
  });
  const [imageUrl, setImageUrl] = useState<string | null>(initial.image_url ?? null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setSaving(true);
    const payload = { ...form, image_url: imageUrl };
    const { error: saveErr } = isEdit
      ? await supabase.from('training_programs').update(payload).eq('id', initial.id)
      : await supabase
          .from('training_programs')
          .insert({ ...payload, is_visible: true, sort_order: 99 });
    setSaving(false);
    if (saveErr) {
      setErr(getErrorMessage(saveErr));
      return;
    }
    await logActivity(isEdit ? 'Updated' : 'Created', 'training program', initial.id ?? null, {
      title: form.title,
    });
    onSaved();
  };

  return (
    <AdminModal title={isEdit ? 'Edit Training Program' : 'Add Training Program'} onClose={onClose} wide>
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="tp-title" className="label">Title *</label>
            <input
              id="tp-title"
              className="input"
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="tp-cat" className="label">Category *</label>
            <select
              id="tp-cat"
              className="input"
              value={form.category}
              onChange={(e) => set('category', e.target.value)}
            >
              {TRAINING_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="tp-desc" className="label">Description *</label>
          <textarea
            id="tp-desc"
            rows={5}
            className="input resize-y"
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            placeholder="What the training covers, who it is for, duration, outcomes…"
            required
          />
        </div>
        <ImageUploader
          bucket="website-assets"
          value={imageUrl}
          onChange={setImageUrl}
          label="Training Photo"
        />
        {err ? <p className="error-text">{err}</p> : null}
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn border border-gray-200 !py-2 text-gray-600 hover:bg-gray-50">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn-primary !py-2">
            {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : isEdit ? 'Save Changes' : 'Add Program'}
          </button>
        </div>
      </form>
    </AdminModal>
  );
}
