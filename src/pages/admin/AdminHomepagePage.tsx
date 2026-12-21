import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Loader2, Plus, Pencil, Trash2, Eye, EyeOff, Image as ImageIcon } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useContent, Spinner, ErrorState, EmptyState } from '@/hooks/useContent';
import { AdminModal, ConfirmDialog, ImageUploader, Toggle } from '@/components/admin/AdminUI';
import { logActivity, deleteStoredFile } from '@/services/storage';
import { getErrorMessage } from '@/lib/utils';
import type { HeroSlide, WebsiteStatistic } from '@/lib/types';

interface SlideFormValues {
  headline: string;
  description: string;
  cta_primary_label: string;
  cta_primary_url: string;
  cta_secondary_label: string;
  cta_secondary_url: string;
}

export function AdminHomepagePage() {
  const slidesState = useContent<HeroSlide>('hero_slides', {
    order: { column: 'sort_order', ascending: true },
  });
  const statsState = useContent<WebsiteStatistic>('website_statistics', {
    order: { column: 'sort_order', ascending: true },
  });
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [stats, setStats] = useState<WebsiteStatistic[]>([]);
  useEffect(() => setSlides(slidesState.data), [slidesState.data]);
  useEffect(() => setStats(statsState.data), [statsState.data]);

  const [editing, setEditing] = useState<HeroSlide | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<HeroSlide | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const toggleSlidePublished = async (slide: HeroSlide) => {
    setActionError(null);
    const { error: err } = await supabase
      .from('hero_slides')
      .update({ is_published: !slide.is_published })
      .eq('id', slide.id);
    if (err) {
      setActionError(getErrorMessage(err));
      return;
    }
    setSlides((r) => r.map((x) => (x.id === slide.id ? { ...x, is_published: !x.is_published } : x)));
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    const { error: err } = await supabase.from('hero_slides').delete().eq('id', deleting.id);
    setBusy(false);
    if (err) {
      setActionError(getErrorMessage(err));
      setDeleting(null);
      return;
    }
    await deleteStoredFile(deleting.image_url);
    setSlides((r) => r.filter((x) => x.id !== deleting.id));
    setDeleting(null);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-dark-900">Homepage Content</h1>
        <p className="text-sm text-gray-500">Control the hero slider and impact statistics on the home page.</p>
      </div>

      {actionError && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{actionError}</p>
      )}

      {/* Hero slides */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-dark-900">Hero Slides</h2>
          <button onClick={() => setCreating(true)} className="btn-primary !py-2.5">
            <Plus className="h-4 w-4" /> New Slide
          </button>
        </div>

        {slidesState.loading ? (
          <Spinner label="Loading slides…" />
        ) : slidesState.error ? (
          <ErrorState message={slidesState.error} />
        ) : slides.length === 0 ? (
          <EmptyState icon={<ImageIcon className="h-10 w-10" />} title="No slides yet" description="Create the first hero slide." />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {slides.map((slide) => (
              <div key={slide.id} className="card overflow-hidden">
                <div className="relative h-40 bg-dark-900">
                  {slide.image_url ? (
                    <img src={slide.image_url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-gray-500">
                      <ImageIcon className="h-8 w-8" />
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <p className="line-clamp-2 font-semibold text-dark-900">{slide.headline}</p>
                  <p className="mt-2 line-clamp-2 text-xs text-gray-500">{slide.description || 'No description'}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <button
                      onClick={() => toggleSlidePublished(slide)}
                      className={`badge ${slide.is_published ? 'bg-primary-50 text-primary-700' : 'bg-gray-100 text-gray-500'}`}
                    >
                      {slide.is_published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                      {slide.is_published ? 'Published' : 'Hidden'}
                    </button>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => setEditing(slide)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-primary-50 hover:text-primary-600"
                        aria-label={`Edit slide: ${slide.headline}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleting(slide)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600"
                        aria-label={`Delete slide: ${slide.headline}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Impact statistics */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-dark-900">Impact Statistics</h2>
          <StatRowEditor onSaved={(saved) => setStats((r) => [...r, saved])} />
        </div>

        {statsState.loading ? (
          <Spinner label="Loading statistics…" />
        ) : statsState.error ? (
          <ErrorState message={statsState.error} />
        ) : stats.length === 0 ? (
          <EmptyState title="No statistics yet" description="Add numbers that show your impact." />
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead className="border-b border-gray-100 bg-gray-50">
                <tr>
                  <th className="table-th">Label</th>
                  <th className="table-th">Value</th>
                  <th className="table-th">Suffix</th>
                  <th className="table-th">Status</th>
                  <th className="table-th text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {stats.map((stat) => (
                  <StatRow key={stat.id} stat={stat} onChange={(s) => setStats((r) => r.map((x) => (x.id === s.id ? s : x)))} onRemove={(id) => setStats((r) => r.filter((x) => x.id !== id))} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {(creating || editing) && (
        <SlideFormModal
          existing={editing}
          onClose={() => {
            setCreating(false);
            setEditing(null);
          }}
          onSaved={(saved) => {
            setSlides((r) => {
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
          title="Delete slide"
          message={`Delete "${deleting.headline}"? This cannot be undone.`}
          busy={busy}
          onCancel={() => setDeleting(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}

function StatRow({
  stat,
  onChange,
  onRemove,
}: {
  stat: WebsiteStatistic;
  onChange: (s: WebsiteStatistic) => void;
  onRemove: (id: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [label, setLabel] = useState(stat.label);
  const [value, setValue] = useState(stat.value);
  const [suffix, setSuffix] = useState(stat.suffix);
  const [busy, setBusy] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  const save = async () => {
    setBusy(true);
    const { data, error: err } = await supabase
      .from('website_statistics')
      .update({ label, value, suffix })
      .eq('id', stat.id)
      .select()
      .single();
    setBusy(false);
    if (err || !data) return;
    onChange(data as WebsiteStatistic);
    setEditing(false);
  };

  const remove = async () => {
    setBusy(true);
    const { error: err } = await supabase.from('website_statistics').delete().eq('id', stat.id);
    setBusy(false);
    if (err) return;
    onRemove(stat.id);
  };

  const togglePublished = async () => {
    const { data, error: err } = await supabase
      .from('website_statistics')
      .update({ is_published: !stat.is_published })
      .eq('id', stat.id)
      .select()
      .single();
    if (err || !data) return;
    onChange(data as WebsiteStatistic);
  };

  if (editing) {
    return (
      <tr className="bg-primary-50/40">
        <td className="table-td">
          <input className="input !py-1.5" value={label} onChange={(e) => setLabel(e.target.value)} aria-label="Statistic label" />
        </td>
        <td className="table-td">
          <input type="number" className="input !w-24 !py-1.5" value={value} onChange={(e) => setValue(Number(e.target.value))} aria-label="Statistic value" />
        </td>
        <td className="table-td">
          <input className="input !w-16 !py-1.5" value={suffix} onChange={(e) => setSuffix(e.target.value)} aria-label="Statistic suffix" />
        </td>
        <td className="table-td" colSpan={2}>
          <div className="flex justify-end gap-2">
            <button onClick={() => setEditing(false)} className="btn border border-gray-200 !py-1.5 text-xs text-gray-600" disabled={busy}>Cancel</button>
            <button onClick={save} className="btn-primary !py-1.5 text-xs" disabled={busy}>
              {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Save'}
            </button>
          </div>
        </td>
      </tr>
    );
  }

  return (
    <tr className="hover:bg-gray-50/60">
      <td className="table-td font-semibold">{stat.label}</td>
      <td className="table-td text-gray-600">{stat.value}</td>
      <td className="table-td text-gray-600">{stat.suffix}</td>
      <td className="table-td">
        <button
          onClick={togglePublished}
          className={`badge ${stat.is_published ? 'bg-primary-50 text-primary-700' : 'bg-gray-100 text-gray-500'}`}
        >
          {stat.is_published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
          {stat.is_published ? 'Published' : 'Hidden'}
        </button>
      </td>
      <td className="table-td">
        <div className="flex justify-end gap-1.5">
          <button
            onClick={() => setEditing(true)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-primary-50 hover:text-primary-600"
            aria-label={`Edit ${stat.label}`}
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            onClick={() => setShowDelete(true)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600"
            aria-label={`Delete ${stat.label}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </td>
      {showDelete && (
        <td colSpan={5} className="!p-0">
          <div className="fixed inset-0 z-50" />
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-950/60 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl" role="alertdialog" aria-modal="true">
              <h2 className="font-display text-lg font-bold text-dark-900">Delete statistic</h2>
              <p className="mt-2 text-sm text-gray-600">Delete "{stat.label}"? This cannot be undone.</p>
              <div className="mt-6 flex justify-end gap-3">
                <button onClick={() => setShowDelete(false)} className="btn border border-gray-200 !py-2 text-gray-600" disabled={busy}>Cancel</button>
                <button onClick={remove} className="btn bg-red-600 !py-2 text-white hover:bg-red-700" disabled={busy}>
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        </td>
      )}
    </tr>
  );
}

function StatRowEditor({ onSaved }: { onSaved: (s: WebsiteStatistic) => void }) {
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState('');
  const [value, setValue] = useState(0);
  const [suffix, setSuffix] = useState('+');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    if (!label.trim()) {
      setError('Label is required');
      return;
    }
    setBusy(true);
    const { data, error: err } = await supabase
      .from('website_statistics')
      .insert({ label: label.trim(), value, suffix })
      .select()
      .single();
    setBusy(false);
    if (err || !data) {
      setError(err ? getErrorMessage(err) : 'Create failed');
      return;
    }
    onSaved(data as WebsiteStatistic);
    setOpen(false);
    setLabel('');
    setValue(0);
    setSuffix('+');
  };

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="btn-primary !py-2.5">
        <Plus className="h-4 w-4" /> New Statistic
      </button>
    );
  }

  return (
    <AdminModal title="New Statistic" onClose={() => setOpen(false)}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="space-y-4"
      >
        <div>
          <label htmlFor="st-label" className="label">Label *</label>
          <input id="st-label" className="input" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Hectares Under Cultivation" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="st-value" className="label">Value</label>
            <input id="st-value" type="number" className="input" value={value} onChange={(e) => setValue(Number(e.target.value))} />
          </div>
          <div>
            <label htmlFor="st-suffix" className="label">Suffix</label>
            <input id="st-suffix" className="input" value={suffix} onChange={(e) => setSuffix(e.target.value)} placeholder="+" />
          </div>
        </div>
        {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={() => setOpen(false)} className="btn border border-gray-200 !py-2.5 text-gray-600 hover:bg-gray-50">Cancel</button>
          <button type="submit" disabled={busy} className="btn-primary !py-2.5">
            {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : 'Create Statistic'}
          </button>
        </div>
      </form>
    </AdminModal>
  );
}

function SlideFormModal({
  existing,
  onClose,
  onSaved,
}: {
  existing: HeroSlide | null;
  onClose: () => void;
  onSaved: (s: HeroSlide) => void;
}) {
  const [imageUrl, setImageUrl] = useState<string | null>(existing?.image_url ?? null);
  const [isPublished, setIsPublished] = useState(existing?.is_published ?? false);
  const [sortOrder, setSortOrder] = useState(existing?.sort_order ?? 0);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SlideFormValues>({
    defaultValues: {
      headline: existing?.headline ?? '',
      description: existing?.description ?? '',
      cta_primary_label: existing?.cta_primary_label ?? '',
      cta_primary_url: existing?.cta_primary_url ?? '',
      cta_secondary_label: existing?.cta_secondary_label ?? '',
      cta_secondary_url: existing?.cta_secondary_url ?? '',
    },
  });

  const onSubmit = async (values: SlideFormValues) => {
    setServerError(null);
    const payload = {
      headline: values.headline,
      description: values.description || null,
      cta_primary_label: values.cta_primary_label || null,
      cta_primary_url: values.cta_primary_url || null,
      cta_secondary_label: values.cta_secondary_label || null,
      cta_secondary_url: values.cta_secondary_url || null,
      image_url: imageUrl,
      sort_order: sortOrder,
      is_published: isPublished,
    };
    const { data: saved, error: err } = existing
      ? await supabase.from('hero_slides').update(payload).eq('id', existing.id).select().single()
      : await supabase.from('hero_slides').insert(payload).select().single();
    if (err || !saved) {
      setServerError(err ? getErrorMessage(err) : 'Save failed. Please try again.');
      return;
    }
    onSaved(saved as HeroSlide);
  };

  return (
    <AdminModal title={existing ? 'Edit Slide' : 'New Slide'} onClose={onClose} wide>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="h-headline" className="label">Headline *</label>
            <input id="h-headline" className="input" {...register('headline', { required: 'Headline is required' })} />
            {errors.headline && <p className="error-text">{errors.headline.message}</p>}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="h-desc" className="label">Description</label>
            <textarea id="h-desc" rows={3} className="input resize-y" {...register('description')} />
          </div>
          <div>
            <label htmlFor="h-c1l" className="label">Primary Button Label</label>
            <input id="h-c1l" className="input" placeholder="Explore Our Services" {...register('cta_primary_label')} />
          </div>
          <div>
            <label htmlFor="h-c1u" className="label">Primary Button Link</label>
            <input id="h-c1u" className="input" placeholder="/services" {...register('cta_primary_url')} />
          </div>
          <div>
            <label htmlFor="h-c2l" className="label">Secondary Button Label</label>
            <input id="h-c2l" className="input" placeholder="Become a Partner" {...register('cta_secondary_label')} />
          </div>
          <div>
            <label htmlFor="h-c2u" className="label">Secondary Button Link</label>
            <input id="h-c2u" className="input" placeholder="/become-a-partner" {...register('cta_secondary_url')} />
          </div>
          <div>
            <label htmlFor="h-order" className="label">Sort Order</label>
            <input
              id="h-order"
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
              label="Background Image"
            />
          </div>
        </div>
        {serverError && (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{serverError}</p>
        )}
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn border border-gray-200 !py-2.5 text-gray-600 hover:bg-gray-50">Cancel</button>
          <button type="submit" disabled={isSubmitting} className="btn-primary !py-2.5">
            {isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : existing ? 'Save Changes' : 'Create Slide'}
          </button>
        </div>
      </form>
    </AdminModal>
  );
}
