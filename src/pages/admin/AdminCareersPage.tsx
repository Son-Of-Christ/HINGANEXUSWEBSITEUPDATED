import { useEffect, useState } from 'react';
import { Plus, Loader2, Pencil, Trash2, Users, FileText, Download } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useContent, Spinner, ErrorState, EmptyState } from '@/hooks/useContent';
import { AdminModal, ConfirmDialog, Toolbar, Toggle } from '@/components/admin/AdminUI';
import { uploadFile, getSignedUrl, deleteStoredFile, logActivity } from '@/services/storage';
import { getErrorMessage, formatDate } from '@/lib/utils';
import { EMPLOYMENT_TYPES } from '@/lib/constants';
import type { JobPosting, JobApplication } from '@/lib/types';

const EMPTY_JOB = {
  title: '',
  description: '',
  location: 'Musanze, Rwanda',
  employment_type: 'Full-time',
  max_applications: 50,
};

export function AdminCareersPage() {
  const { data: jobs, loading, error, refetch } = useContent<JobPosting>('job_postings', {
    order: { column: 'created_at', ascending: false },
  });
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Partial<JobPosting> | null>(null);
  const [deleting, setDeleting] = useState<JobPosting | null>(null);
  const [viewingApps, setViewingApps] = useState<JobPosting | null>(null);

  const filtered = jobs.filter((j) =>
    j.title.toLowerCase().includes(search.toLowerCase())
  );

  const setVisibility = async (job: JobPosting, is_visible: boolean) => {
    const { error: err } = await supabase
      .from('job_postings')
      .update({ is_visible })
      .eq('id', job.id);
    if (!err) {
      await logActivity(is_visible ? 'Published' : 'Hid', 'job posting', job.id, { title: job.title });
      refetch();
    }
  };

  const toggleStatus = async (job: JobPosting) => {
    const next = job.status === 'Open' ? 'Closed' : 'Open';
    const { error: err } = await supabase
      .from('job_postings')
      .update({ status: next })
      .eq('id', job.id);
    if (!err) {
      await logActivity('Changed status', 'job posting', job.id, { title: job.title, status: next });
      refetch();
    }
  };

  const remove = async () => {
    if (!deleting) return;
    const { error: err } = await supabase.from('job_postings').delete().eq('id', deleting.id);
    if (!err) {
      await logActivity('Deleted', 'job posting', deleting.id, { title: deleting.title });
      setDeleting(null);
      refetch();
    }
  };

  if (loading) return <Spinner label="Loading jobs…" />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-dark-900">Careers & Jobs</h1>
          <p className="text-sm text-gray-500">
            Post jobs, set application limits and review submitted CVs. Showing a job on the Careers
            page also shows the Careers link in the website menu.
          </p>
        </div>
        <button onClick={() => setEditing(EMPTY_JOB)} className="btn-primary !py-2.5">
          <Plus className="h-4 w-4" /> Post a Job
        </button>
      </div>

      <Toolbar search={search} onSearch={setSearch} placeholder="Search jobs…" />

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="h-10 w-10" />}
          title="No jobs posted yet"
          description="Post your first job so visitors can apply with their CV."
        />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-400">
                <th className="px-5 py-3 font-semibold">Job</th>
                <th className="px-5 py-3 font-semibold">Type</th>
                <th className="px-5 py-3 font-semibold">Applications</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Visible</th>
                <th className="px-5 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((job) => (
                <tr key={job.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-dark-900">{job.title}</p>
                    <p className="text-xs text-gray-400">{job.location} · posted {formatDate(job.created_at)}</p>
                  </td>
                  <td className="px-5 py-4 text-gray-600">{job.employment_type}</td>
                  <td className="px-5 py-4">
                    <button
                      onClick={() => setViewingApps(job)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 hover:text-primary-700"
                    >
                      <FileText className="h-4 w-4" />
                      {job.applications_count} / {job.max_applications}
                    </button>
                  </td>
                  <td className="px-5 py-4">
                    <button
                      onClick={() => toggleStatus(job)}
                      className={`badge cursor-pointer ${
                        job.status === 'Open' && job.applications_count < job.max_applications
                          ? 'bg-primary-50 text-primary-700'
                          : 'bg-red-50 text-red-600'
                      }`}
                      title="Click to open or close applications"
                    >
                      {job.status === 'Open' && job.applications_count >= job.max_applications
                        ? 'Full'
                        : job.status}
                    </button>
                  </td>
                  <td className="px-5 py-4">
                    <Toggle
                      checked={job.is_visible}
                      onChange={(v) => setVisibility(job, v)}
                      label={job.is_visible ? 'Shown' : 'Hidden'}
                    />
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setViewingApps(job)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-primary-50 hover:text-primary-600"
                        title="View applications"
                      >
                        <FileText className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setEditing(job)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-primary-50 hover:text-primary-600"
                        title="Edit job"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleting(job)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600"
                        title="Delete job"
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

      {editing ? (
        <JobForm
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
          title="Delete this job?"
          message={`"${deleting.title}" and all its submitted applications will be permanently removed. CV files are deleted from storage.`}
          onConfirm={remove}
          onCancel={() => setDeleting(null)}
        />
      ) : null}

      {viewingApps ? (
        <ApplicationsModal job={viewingApps} onClose={() => setViewingApps(null)} />
      ) : null}
    </div>
  );
}

function JobForm({
  initial,
  onClose,
  onSaved,
}: {
  initial: Partial<JobPosting>;
  onClose: () => void;
  onSaved: () => void;
}) {
  const isEdit = Boolean(initial.id);
  const [form, setForm] = useState({
    title: initial.title ?? '',
    description: initial.description ?? '',
    location: initial.location ?? 'Musanze, Rwanda',
    employment_type: initial.employment_type ?? 'Full-time',
    max_applications: initial.max_applications ?? 50,
  });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setSaving(true);
    const payload = {
      ...form,
      max_applications: Math.max(1, Math.floor(form.max_applications)),
    };
    const { error: saveErr } = isEdit
      ? await supabase.from('job_postings').update(payload).eq('id', initial.id)
      : await supabase.from('job_postings').insert({ ...payload, is_visible: true, status: 'Open' });
    setSaving(false);
    if (saveErr) {
      setErr(getErrorMessage(saveErr));
      return;
    }
    await logActivity(isEdit ? 'Updated' : 'Created', 'job posting', initial.id ?? null, {
      title: form.title,
    });
    onSaved();
  };

  return (
    <AdminModal title={isEdit ? 'Edit Job' : 'Post a New Job'} onClose={onClose} wide>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="job-title" className="label">Job Title *</label>
          <input
            id="job-title"
            className="input"
            value={form.title}
            onChange={(e) => set('title', e.target.value)}
            required
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="job-loc" className="label">Location</label>
            <input id="job-loc" className="input" value={form.location} onChange={(e) => set('location', e.target.value)} />
          </div>
          <div>
            <label htmlFor="job-type" className="label">Employment Type</label>
            <select
              id="job-type"
              className="input"
              value={form.employment_type}
              onChange={(e) => set('employment_type', e.target.value)}
            >
              {EMPLOYMENT_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="job-max" className="label">Application Limit *</label>
            <input
              id="job-max"
              type="number"
              min={1}
              className="input"
              value={form.max_applications}
              onChange={(e) => set('max_applications', Number(e.target.value))}
              required
            />
            <p className="mt-1 text-xs text-gray-400">Applications auto-close at this number.</p>
          </div>
        </div>
        <div>
          <label htmlFor="job-desc" className="label">Job Description *</label>
          <textarea
            id="job-desc"
            rows={7}
            className="input resize-y"
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            placeholder={'Responsibilities…\n\nRequirements…\n\nWhat we offer…'}
            required
          />
          <p className="mt-1 text-xs text-gray-400">Separate sections with an empty line.</p>
        </div>
        {err ? <p className="error-text">{err}</p> : null}
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn border border-gray-200 !py-2 text-gray-600 hover:bg-gray-50">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn-primary !py-2">
            {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : isEdit ? 'Save Changes' : 'Publish Job'}
          </button>
        </div>
      </form>
    </AdminModal>
  );
}

function ApplicationsModal({ job, onClose }: { job: JobPosting; onClose: () => void }) {
  const [apps, setApps] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error: fetchErr } = await supabase
        .from('job_applications')
        .select('*')
        .eq('job_id', job.id)
        .order('created_at', { ascending: false });
      if (cancelled) return;
      if (fetchErr) setErr(getErrorMessage(fetchErr));
      setApps((data as JobApplication[]) ?? []);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [job.id]);

  const downloadCv = async (app: JobApplication) => {
    try {
      const url = await getSignedUrl('career-cvs', app.cv_path, 600);
      window.open(url, '_blank', 'noopener');
    } catch {
      setErr('Could not open the CV. Please try again.');
    }
  };

  const removeApplication = async (app: JobApplication) => {
    await deleteStoredCv(app.cv_path);
    const { error: delErr } = await supabase.from('job_applications').delete().eq('id', app.id);
    if (!delErr) setApps((a) => a.filter((x) => x.id !== app.id));
  };

  return (
    <AdminModal title={`Applications — ${job.title}`} onClose={onClose} wide>
      {loading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="h-7 w-7 animate-spin text-primary-400" />
        </div>
      ) : err ? (
        <ErrorState message={err} />
      ) : apps.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-8 w-8" />}
          title="No applications yet"
          description="Submitted CVs will appear here as people apply."
        />
      ) : (
        <div className="space-y-3">
          {apps.map((app) => (
            <div key={app.id} className="rounded-xl border border-gray-100 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-dark-900">{app.full_name}</p>
                  <p className="text-xs text-gray-500">
                    {app.email}
                    {app.phone ? ` · ${app.phone}` : ''} · {formatDate(app.created_at)}
                  </p>
                  {app.message ? (
                    <p className="mt-2 text-sm text-gray-600">{app.message}</p>
                  ) : null}
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => downloadCv(app)} className="btn-outline !py-1.5 text-xs">
                    <Download className="h-3.5 w-3.5" /> CV
                  </button>
                  <button
                    onClick={() => removeApplication(app)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600"
                    title="Remove application"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminModal>
  );
}

async function deleteStoredCv(path: string) {
  await supabase.storage.from('career-cvs').remove([path]);
}
