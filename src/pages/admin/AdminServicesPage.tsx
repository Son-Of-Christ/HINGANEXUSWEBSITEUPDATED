import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Loader2, Plus, Pencil, Trash2, Eye, EyeOff } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useContent, Spinner, ErrorState, EmptyState } from '@/hooks/useContent';
import { AdminModal, ConfirmDialog, ImageUploader, Toolbar, Toggle } from '@/components/admin/AdminUI';
import { logActivity, deleteStoredFile } from '@/services/storage';
import { getErrorMessage, slugify } from '@/lib/utils';
import type { Service } from '@/lib/types';

interface ServiceFormValues {
  title: string;
  slug: string;
  summary: string;
  description: string;
  features: string;
}

export function AdminServicesPage() {
  const { data: services, loading, error } = useContent<Service>('services', {
    order: { column: 'sort_order', ascending: true },
  });
  const [rows, setRows] = useState<Service[]>([]);
  useEffect(() => setRows(services), [services]);

  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Service | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Service | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const filtered = rows.filter((s) =>
    s.title.toLowerCase().includes(search.toLowerCase())
  );

  const togglePublished = async (service: Service) => {
    setActionError(null);
    const { error: err } = await supabase
      .from('services')
      .update({ is_published: !service.is_published })
      .eq('id', service.id);
    if (err) {
      setActionError(getErrorMessage(err));
      return;
    }
    await logActivity(service.is_published ? 'Unpublished' : 'Published', 'service', service.id, {
      title: service.title,
    });
    setRows((r) => r.map((x) => (x.id === service.id ? { ...x, is_published: !x.is_published } : x)));
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    const { error: err } = await supabase.from('services').delete().eq('id', deleting.id);
    setBusy(false);
    if (err) {
      setActionError(getErrorMessage(err));
      setDeleting(null);
      return;
    }
    await logActivity('Deleted', 'service', deleting.id, { title: deleting.title });
    await deleteStoredFile(deleting.image_url);
    setRows((r) => r.filter((x) => x.id !== deleting.id));
    setDeleting(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-dark-900">Services</h1>
          <p className="text-sm text-gray-500">Manage the service pillars shown on the website.</p>
        </div>
        <button onClick={() => setCreating(true)} className="btn-primary !py-2.5">
          <Plus className="h-4 w-4" /> New Service
        </button>
      </div>

      <Toolbar search={search} onSearch={setSearch} placeholder="Search services…" />

      {actionError && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{actionError}</p>
      )}

      {loading ? (
        <Spinner label="Loading services…" />
      ) : error ? (
        <ErrorState message={error} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={search ? 'No matches found' : 'No services yet'}
          description={search ? 'Try a different search.' : 'Create your first service.'}
        />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead className="border-b border-gray-100 bg-gray-50">
              <tr>
                <th className="table-th">Service</th>
                <th className="table-th">Order</th>
                <th className="table-th">Status</th>
                <th className="table-th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((service) => (
                <tr key={service.id} className="hover:bg-gray-50/60">
                  <td className="table-td">
                    <div className="flex items-center gap-3">
                      {service.image_url ? (
                        <img src={service.image_url} alt="" className="h-11 w-16 rounded-lg object-cover" />
                      ) : (
                        <span className="flex h-11 w-16 items-center justify-center rounded-lg bg-primary-50 text-xs font-bold text-primary-500">
                          {service.title.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="max-w-xs truncate font-semibold">{service.title}</p>
                        <p className="truncate text-xs text-gray-400">/{service.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="table-td text-gray-500">{service.sort_order}</td>
                  <td className="table-td">
                    <button
                      onClick={() => togglePublished(service)}
                      className={`badge ${service.is_published ? 'bg-primary-50 text-primary-700' : 'bg-gray-100 text-gray-500'}`}
                    >
                      {service.is_published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                      {service.is_published ? 'Published' : 'Hidden'}
                    </button>
                  </td>
                  <td className="table-td">
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => setEditing(service)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-primary-50 hover:text-primary-600"
                        aria-label={`Edit ${service.title}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleting(service)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600"
                        aria-label={`Delete ${service.title}`}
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
        <ServiceFormModal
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
          title="Delete service"
          message={`Delete "${deleting.title}"? This cannot be undone.`}
          busy={busy}
          onCancel={() => setDeleting(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}

function ServiceFormModal({
  existing,
  onClose,
  onSaved,
}: {
  existing: Service | null;
  onClose: () => void;
  onSaved: (s: Service) => void;
}) {
  const [imageUrl, setImageUrl] = useState<string | null>(existing?.image_url ?? null);
  const [isPublished, setIsPublished] = useState(existing?.is_published ?? false);
  const [sortOrder, setSortOrder] = useState(existing?.sort_order ?? 0);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ServiceFormValues>({
    defaultValues: {
      title: existing?.title ?? '',
      slug: existing?.slug ?? '',
      summary: existing?.summary ?? '',
      description: existing?.description ?? '',
      features: (existing?.features ?? []).join('\n'),
    },
  });

  const onSubmit = async (values: ServiceFormValues) => {
    setServerError(null);
    const slug = values.slug || slugify(values.title);
    const features = values.features
      .split('\n')
      .map((f) => f.trim())
      .filter(Boolean);
    const payload = {
      title: values.title,
      slug,
      summary: values.summary,
      description: values.description,
      features,
      image_url: imageUrl,
      sort_order: sortOrder,
      is_published: isPublished,
    };
    const { data: saved, error: err } = existing
      ? await supabase.from('services').update(payload).eq('id', existing.id).select().single()
      : await supabase.from('services').insert(payload).select().single();
    if (err || !saved) {
      setServerError(err ? getErrorMessage(err) : 'Save failed. Please try again.');
      return;
    }
    await logActivity(existing ? 'Updated' : 'Created', 'service', saved.id, { title: saved.title });
    onSaved(saved as Service);
  };

  return (
    <AdminModal title={existing ? 'Edit Service' : 'New Service'} onClose={onClose} wide>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="s-title" className="label">Title *</label>
            <input
              id="s-title"
              className="input"
              {...register('title', {
                required: 'Title is required',
                onBlur: (e: React.FocusEvent<HTMLInputElement>) => {
                  if (!existing && !watch('slug') && e.target.value) {
                    setValue('slug', slugify(e.target.value));
                  }
                },
              })}
            />
            {errors.title && <p className="error-text">{errors.title.message}</p>}
          </div>
          <div>
            <label htmlFor="s-slug" className="label">URL Slug</label>
            <input id="s-slug" className="input" placeholder="auto-generated-from-title" {...register('slug')} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="s-summary" className="label">Summary *</label>
            <textarea
              id="s-summary"
              rows={2}
              className="input resize-y"
              {...register('summary', { required: 'Summary is required' })}
            />
            {errors.summary && <p className="error-text">{errors.summary.message}</p>}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="s-description" className="label">Full Description *</label>
            <textarea
              id="s-description"
              rows={6}
              className="input resize-y"
              {...register('description', { required: 'Description is required' })}
            />
            {errors.description && <p className="error-text">{errors.description.message}</p>}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="s-features" className="label">Features (one per line)</label>
            <textarea
              id="s-features"
              rows={5}
              className="input resize-y"
              placeholder={'Modern greenhouse technologies\nVegetable production'}
              {...register('features')}
            />
            <p className="mt-1 text-xs text-gray-400">Each line becomes one bullet on the website.</p>
          </div>
          <div>
            <label htmlFor="s-order" className="label">Sort Order</label>
            <input
              id="s-order"
              type="number"
              className="input"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
            />
          </div>
          <div className="flex items-end pb-1">
            <Toggle checked={isPublished} onChange={setIsPublished} label="Visible on website" />
          </div>
          <div className="sm:col-span-2">
            <ImageUploader
              bucket="website-assets"
              value={imageUrl}
              onChange={setImageUrl}
              label="Service Image"
            />
          </div>
        </div>
        {serverError && (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{serverError}</p>
        )}
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn border border-gray-200 !py-2.5 text-gray-600 hover:bg-gray-50">
            Cancel
          </button>
          <button type="submit" disabled={isSubmitting} className="btn-primary !py-2.5">
            {isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : existing ? 'Save Changes' : 'Create Service'}
          </button>
        </div>
      </form>
    </AdminModal>
  );
}
