import { useRef, useState, type FormEvent } from 'react';
import {
  Briefcase,
  MapPin,
  Clock,
  XCircle,
  CheckCircle2,
  UploadCloud,
  Loader2,
  Users,
  Lock,
} from 'lucide-react';
import { useSeo, breadcrumbJsonLd } from '@/hooks/useSeo';
import { useContent, Spinner, ErrorState, EmptyState } from '@/hooks/useContent';
import { SectionHeading, Reveal } from '@/components/ui';
import { supabase } from '@/lib/supabase';
import { uploadFile } from '@/services/storage';
import { getErrorMessage } from '@/lib/utils';
import { formatDate } from '@/lib/utils';
import type { JobPosting } from '@/lib/types';

export function CareersPage() {
  useSeo({
    title: 'Careers & Jobs in Agriculture Rwanda | HINGANEXUS Musanze',
    description:
      'Open jobs, internships and career opportunities at HINGANEXUS in Musanze, Northern Province Rwanda. Apply online in modern greenhouse farming, livestock, and agricultural innovation.',
    path: '/careers',
    jsonLd: breadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Careers', path: '/careers' },
    ]),
  });

  const { data: jobs, loading, error } = useContent<JobPosting>('job_postings', {
    filters: { is_visible: true },
    order: { column: 'created_at', ascending: false },
  });

  const openJobs = jobs.filter((j) => j.status === 'Open' && j.applications_count < j.max_applications);

  return (
    <div className="pt-18">
      <section className="bg-gradient-to-br from-dark-900 via-primary-800 to-primary-600 py-20">
        <div className="container-xl">
          <SectionHeading
            eyebrow="Careers"
            title="Build Your Career in Agriculture"
            description="Join our team in Musanze, Northern Province — Rwanda. Grow your skills in modern farming, innovation and agribusiness."
            light
          />
        </div>
      </section>

      <section className="container-xl py-16 sm:py-20">
        {loading ? (
          <Spinner label="Loading open positions..." />
        ) : error ? (
          <div className="mx-auto max-w-md"><ErrorState message={error} /></div>
        ) : jobs.length === 0 ? (
          <div className="mx-auto max-w-md">
            <EmptyState
              icon={<Briefcase className="h-10 w-10" />}
              title="No open positions right now"
              description="New job and internship opportunities will be published here. Check back soon."
            />
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            {jobs.map((job, i) => (
              <Reveal key={job.id} delay={(i % 2) * 100}>
                <JobCard job={job} />
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function JobCard({ job }: { job: JobPosting }) {
  const [applyOpen, setApplyOpen] = useState(false);
  const full = job.applications_count >= job.max_applications;
  const closed = job.status !== 'Open' || full;

  return (
    <article className="card flex h-full flex-col p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-dark-900">{job.title}</h2>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-primary-500" />
              {job.location}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-primary-500" />
              {job.employment_type}
            </span>
            <span>{formatDate(job.created_at)}</span>
          </div>
        </div>
        {closed ? (
          <span className="badge shrink-0 bg-red-50 text-red-600">
            <XCircle className="h-3 w-3" />
            {job.status === 'Closed' ? 'Closed' : 'Full'}
          </span>
        ) : (
          <span className="badge shrink-0 bg-primary-50 text-primary-700">
            <CheckCircle2 className="h-3 w-3" />
            Open
          </span>
        )}
      </div>

      <div className="mt-4 flex-1 space-y-4">
        {job.description.split(/\n{2,}/).map((para, i) => (
          <p key={i} className="text-sm leading-relaxed text-gray-600">
            {para}
          </p>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-5">
        <span className="inline-flex items-center gap-1.5 text-xs text-gray-400">
          <Users className="h-3.5 w-3.5" />
          {job.applications_count} of {job.max_applications} applications received
        </span>
        {closed ? (
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-400">
            <Lock className="h-4 w-4" />
            Applications closed
          </span>
        ) : (
          <button onClick={() => setApplyOpen(true)} className="btn-primary !py-2 text-sm">
            Apply Now
          </button>
        )}
      </div>

      {applyOpen ? <ApplicationModal job={job} onClose={() => setApplyOpen(false)} /> : null}
    </article>
  );
}

function ApplicationModal({ job, onClose }: { job: JobPosting; onClose: () => void }) {
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', message: '' });
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const cvInputRef = useRef<HTMLInputElement>(null);

  const set = (key: keyof typeof form, value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (!file) {
      setErr('Please attach your CV (PDF or Word document).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErr('CV must be smaller than 10MB.');
      return;
    }
    setSubmitting(true);
    try {
      const { path } = await uploadFile('career-cvs', file, 'applications');
      const { error: insertErr } = await supabase.from('job_applications').insert({
        job_id: job.id,
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        cv_path: path,
        cv_name: file.name,
        message: form.message.trim() || null,
      });
      if (insertErr) throw insertErr;
      setDone(true);
    } catch (submitErr) {
      setErr(getErrorMessage(submitErr));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-dark-950/60 p-4 backdrop-blur-sm sm:p-8"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Apply for ${job.title}`}
    >
      <div
        className="mx-auto w-full max-w-xl animate-fade-up rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {done ? (
          <div className="flex flex-col items-center px-8 py-14 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-50 text-primary-600">
              <CheckCircle2 className="h-7 w-7" />
            </span>
            <h2 className="mt-4 font-display text-xl font-bold text-dark-900">Application received</h2>
            <p className="mt-2 max-w-sm text-sm text-gray-600">
              Thank you for applying for {job.title}. Our team will review your CV and contact you
              if you are shortlisted.
            </p>
            <button onClick={onClose} className="btn-primary mt-8">Done</button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <div>
                <h2 className="font-display text-lg font-bold text-dark-900">Apply Now</h2>
                <p className="text-xs text-gray-500">{job.title} — {job.location}</p>
              </div>
              <button
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-dark-900"
                aria-label="Close application form"
              >
                ✕
              </button>
            </div>
            <form onSubmit={onSubmit} className="space-y-4 px-6 py-5">
              <div>
                <label htmlFor="app-name" className="label">Full Name *</label>
                <input
                  id="app-name"
                  className="input"
                  value={form.full_name}
                  onChange={(e) => set('full_name', e.target.value)}
                  required
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="app-email" className="label">Email *</label>
                  <input
                    id="app-email"
                    type="email"
                    className="input"
                    value={form.email}
                    onChange={(e) => set('email', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="app-phone" className="label">Phone</label>
                  <input
                    id="app-phone"
                    type="tel"
                    className="input"
                    value={form.phone}
                    onChange={(e) => set('phone', e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="app-message" className="label">Why are you a good fit? (optional)</label>
                <textarea
                  id="app-message"
                  rows={3}
                  className="input resize-y"
                  value={form.message}
                  onChange={(e) => set('message', e.target.value)}
                />
              </div>
              <div>
                <span className="label">CV / Resume *</span>
                <button
                  type="button"
                  onClick={() => cvInputRef.current?.click()}
                  className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 px-4 py-6 text-gray-500 transition hover:border-primary-300 hover:text-primary-600"
                >
                  {file ? (
                    <>
                      <UploadCloud className="h-5 w-5 text-primary-500" />
                      <span className="max-w-full truncate text-sm font-medium text-dark-900">
                        {file.name}
                      </span>
                      <span className="text-xs text-gray-400">Click to choose a different file</span>
                    </>
                  ) : (
                    <>
                      <UploadCloud className="h-5 w-5" />
                      <span className="text-sm font-medium">Upload your CV</span>
                      <span className="text-xs text-gray-400">PDF, DOC or DOCX, up to 10MB</span>
                    </>
                  )}
                </button>
                <input
                  ref={cvInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="sr-only"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                />
              </div>
              {err ? <p className="error-text">{err}</p> : null}
              <button type="submit" disabled={submitting} className="btn-primary w-full">
                {submitting ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Submitting…</>
                ) : (
                  'Submit Application'
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
