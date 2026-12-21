import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Loader2, Plus, Pencil, Trash2, Star, Eye, EyeOff, Video } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useContent, Spinner, ErrorState, EmptyState } from '@/hooks/useContent';
import { AdminModal, ConfirmDialog, ImageUploader, Toolbar } from '@/components/admin/AdminUI';
import { logActivity, uploadFile, deleteStoredFile } from '@/services/storage';
import { getErrorMessage, formatDate } from '@/lib/utils';
import type { Testimonial } from '@/lib/types';

interface TestimonialFormValues {
  name: string;
  organization: string;
  position: string;
  message: string;
  video_url: string;
  video_description: string;
}

export function AdminTestimonialsPage() {
  const { data, loading, error, setData } = useAdminTestimonials();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Testimonial | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Testimonial | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const filtered = data.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      (t.organization ?? '').toLowerCase().includes(search.toLowerCase())
  );

  const togglePublished = async (t: Testimonial) => {
    setActionError(null);
    const { error: err } = await supabase
      .from('testimonials')
      .update({ is_published: !t.is_published })
      .eq('id', t.id);
    if (err) {
      setActionError(getErrorMessage(err));
      return;
    }
    await logActivity(t.is_published ? 'Unpublished' : 'Published', 'testimonial', t.id, { name: t.name });
    setData((rows) => rows.map((r) => (r.id === t.id ? { ...r, is_published: !r.is_published } : r)));
  };

  const toggleFeatured = async (t: Testimonial) => {
    setActionError(null);
    const { error: err } = await supabase
      .from('testimonials')
      .update({ is_featured: !t.is_featured })
      .eq('id', t.id);
    if (err) {
      setActionError(getErrorMessage(err));
      return;
    }
    await logActivity(t.is_featured ? 'Unfeatured' : 'Featured', 'testimonial', t.id, { name: t.name });
    setData((rows) => rows.map((r) => (r.id === t.id ? { ...r, is_featured: !r.is_featured } : r)));
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    const { error: err } = await supabase.from('testimonials').delete().eq('id', deleting.id);
    setBusy(false);
    if (err) {
      setActionError(getErrorMessage(err));
      setDeleting(null);
      return;
    }
    await deleteStoredFile(deleting.image_url);
    if (deleting.video_url) await deleteStoredFile(deleting.video_url);
    await logActivity('Deleted', 'testimonial', deleting.id, { name: deleting.name });
    setData((rows) => rows.filter((r) => r.id !== deleting.id));
    setDeleting(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-dark-900">Testimonials</h1>
          <p className="text-sm text-gray-500">Manage partner testimonials shown on the website.</p>
        </div>
        <button onClick={() => setCreating(true)} className="btn-primary !py-2.5">
          <Plus className="h-4 w-4" /> Add Testimonial
        </button>
      </div>

      <Toolbar search={search} onSearch={setSearch} placeholder="Search by name or organization…" />

      {actionError && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{actionError}</p>
      )}

      {loading ? (
        <Spinner label="Loading testimonials…" />
      ) : error ? (
        <ErrorState message={error} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={search ? 'No matches found' : 'No testimonials yet'}
          description={search ? 'Try a different search term.' : 'Add your first testimonial to show it on the website.'}
        />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead className="border-b border-gray-100 bg-gray-50">
              <tr>
                <th className="table-th">Person</th>
                <th className="table-th">Message</th>
                <th className="table-th">Date</th>
                <th className="table-th">Status</th>
                <th className="table-th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-gray-50/60">
                  <td className="table-td">
                    <div className="flex items-center gap-3">
                      {t.image_url ? (
                        <img src={t.image_url} alt="" className="h-10 w-10 rounded-full object-cover" />
                      ) : (
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-50 text-sm font-bold text-primary-600">
                          {t.name.charAt(0)}
                        </span>
                      )}
                      <div>
                        <p className="font-semibold">{t.name}</p>
                        <p className="text-xs text-gray-500">
                          {[t.position, t.organization].filter(Boolean).join(', ') || '—'}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="table-td max-w-xs">
                    <p className="line-clamp-2 text-gray-600">{t.message}</p>
                    {t.video_url ? (
                      <span className="badge mt-1 bg-blue-50 text-blue-700"><Video className="h-3 w-3" /> Has video</span>
                    ) : null}
                  </td>
                  <td className="table-td whitespace-nowrap text-xs text-gray-500">
                    {formatDate(t.published_at)}
                  </td>
                  <td className="table-td">
                    <div className="flex flex-col gap-1.5">
                      <button
                        onClick={() => togglePublished(t)}
                        className={`badge w-fit ${t.is_published ? 'bg-primary-50 text-primary-700' : 'bg-gray-100 text-gray-500'}`}
                      >
                        {t.is_published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                        {t.is_published ? 'Published' : 'Hidden'}
                      </button>
                      <button
                        onClick={() => toggleFeatured(t)}
                        className={`badge w-fit ${t.is_featured ? 'bg-amber-50 text-amber-700' : 'bg-gray-100 text-gray-500'}`}
                      >
                        <Star className={`h-3 w-3 ${t.is_featured ? 'fill-amber-400 text-amber-400' : ''}`} />
                        {t.is_featured ? 'Featured' : 'Not featured'}
                      </button>
                    </div>
                  </td>
                  <td className="table-td">
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => setEditing(t)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-primary-50 hover:text-primary-600"
                        aria-label={`Edit testimonial by ${t.name}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleting(t)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600"
                        aria-label={`Delete testimonial by ${t.name}`}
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
        <TestimonialFormModal
          existing={editing}
          onClose={() => {
            setCreating(false);
            setEditing(null);
          }}
          onSaved={(saved) => {
            setData((rows) => {
              const exists = rows.some((r) => r.id === saved.id);
              return exists ? rows.map((r) => (r.id === saved.id ? saved : r)) : [saved, ...rows];
            });
            setCreating(false);
            setEditing(null);
          }}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete testimonial"
          message={`Delete the testimonial from "${deleting.name}"? This cannot be undone.`}
          busy={busy}
          onCancel={() => setDeleting(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}

function useAdminTestimonials() {
  const { data, loading, error } = useContent<Testimonial>('testimonials', {
    order: { column: 'created_at', ascending: false },
  });
  const [rows, setRows] = useState<Testimonial[]>([]);

  useEffect(() => {
    setRows(data);
  }, [data]);

  return { data: rows, loading, error, setData: setRows };
}

function TestimonialFormModal({
  existing,
  onClose,
  onSaved,
}: {
  existing: Testimonial | null;
  onClose: () => void;
  onSaved: (t: Testimonial) => void;
}) {
  const [imageUrl, setImageUrl] = useState<string | null>(existing?.image_url ?? null);
  const [videoUrl, setVideoUrl] = useState<string | null>(existing?.video_url ?? null);
  const [videoBusy, setVideoBusy] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TestimonialFormValues>({
    defaultValues: {
      name: existing?.name ?? '',
      organization: existing?.organization ?? '',
      position: existing?.position ?? '',
      message: existing?.message ?? '',
      video_url: existing?.video_url ?? '',
      video_description: existing?.video_description ?? '',
    },
  });

  const videoInputRef = useRef<HTMLInputElement>(null);

  const replaceVideo = async (next: string | null) => {
    const previous = videoUrl;
    setVideoUrl(next);
    if (previous && previous !== next) await deleteStoredFile(previous);
  };

  const onVideoFile = async (file: File | undefined) => {
    if (!file) return;
    setVideoError(null);
    if (!file.type.startsWith('video/')) {
      setVideoError('Please choose a video file (MP4, WebM…)');
      return;
    }
    if (file.size > 100 * 1024 * 1024) {
      setVideoError('Video must be smaller than 100MB. For longer videos, upload to YouTube and paste the link instead.');
      return;
    }
    setVideoBusy(true);
    try {
      const { url } = await uploadFile('website-assets', file, 'testimonial-videos');
      await replaceVideo(url);
    } catch (err) {
      setVideoError(err instanceof Error ? err.message : 'Video upload failed. Please try again.');
    } finally {
      setVideoBusy(false);
    }
  };

  const onSubmit = async (values: TestimonialFormValues) => {
    setServerError(null);
    const payload = {
      name: values.name,
      organization: values.organization || null,
      position: values.position || null,
      message: values.message,
      image_url: imageUrl,
      video_url: values.video_url || videoUrl || null,
      video_description: values.video_description || null,
    };
    const { data: saved, error: err } = existing
      ? await supabase.from('testimonials').update(payload).eq('id', existing.id).select().single()
      : await supabase.from('testimonials').insert(payload).select().single();
    if (err || !saved) {
      setServerError(getErrorMessage(err));
      return;
    }
    await logActivity(existing ? 'Updated' : 'Created', 'testimonial', saved.id, { name: saved.name });
    onSaved(saved as Testimonial);
  };

  return (
    <AdminModal title={existing ? 'Edit Testimonial' : 'Add Testimonial'} onClose={onClose} wide>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="t-name" className="label">Name *</label>
            <input id="t-name" className="input" {...register('name', { required: 'Name is required' })} />
            {errors.name && <p className="error-text">{errors.name.message}</p>}
          </div>
          <div>
            <label htmlFor="t-org" className="label">Organization</label>
            <input id="t-org" className="input" {...register('organization')} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="t-pos" className="label">Position</label>
            <input id="t-pos" className="input" {...register('position')} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="t-msg" className="label">Testimonial Message *</label>
            <textarea id="t-msg" rows={4} className="input resize-y" {...register('message', { required: 'Message is required' })} />
            {errors.message && <p className="error-text">{errors.message.message}</p>}
          </div>
          <div className="sm:col-span-2">
            <ImageUploader
              bucket="testimonials"
              value={imageUrl}
              onChange={setImageUrl}
              label="Profile Picture"
            />
          </div>
          <div className="sm:col-span-2 rounded-xl border border-gray-100 bg-gray-50 p-4">
            <span className="label">
              <span className="inline-flex items-center gap-1.5"><Video className="h-4 w-4 text-primary-500" /> Video Testimonial (optional)</span>
            </span>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="t-video-url" className="text-xs font-medium text-gray-600">YouTube link or uploaded video</label>
                <input
                  id="t-video-url"
                  className="input"
                  placeholder="https://youtube.com/watch?v=… or paste link"
                  {...register('video_url')}
                  onChange={(e) => {
                    (async () => {
                      const next = e.target.value || null;
                      const previous = videoUrl;
                      setVideoUrl(next);
                      if (previous && previous !== next) await deleteStoredFile(previous);
                    })();
                  }}
                />
              </div>
              <div>
                <span className="text-xs font-medium text-gray-600">…or upload a video file (max 100MB)</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => videoInputRef.current?.click()}
                    disabled={videoBusy}
                    className="btn border border-gray-200 !py-2 text-xs text-gray-600 hover:bg-gray-50"
                  >
                    {videoBusy ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Uploading…</> : 'Upload video file'}
                  </button>
                  {videoUrl ? (
                    <span className="badge bg-primary-50 text-primary-700">Video attached</span>
                  ) : null}
                </div>
                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/*"
                  className="sr-only"
                  onChange={(e) => onVideoFile(e.target.files?.[0])}
                />
              </div>
            </div>
            <div className="mt-3">
              <label htmlFor="t-video-desc" className="text-xs font-medium text-gray-600">Small description of the video</label>
              <input
                id="t-video-desc"
                className="input"
                placeholder="e.g. A partner describes our greenhouse project…"
                {...register('video_description')}
              />
            </div>
            {videoError && <p className="error-text">{videoError}</p>}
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
            {isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : existing ? 'Save Changes' : 'Add Testimonial'}
          </button>
        </div>
      </form>
    </AdminModal>
  );
}
