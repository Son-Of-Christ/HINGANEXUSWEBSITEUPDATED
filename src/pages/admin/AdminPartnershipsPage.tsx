import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  Eye,
  Download,
  Loader2,
  Mail,
  Phone,
  Globe2,
  Building2,
  FileText,
  ChevronDown,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useContent, Spinner, ErrorState, EmptyState } from '@/hooks/useContent';
import { AdminModal, Toolbar } from '@/components/admin/AdminUI';
import { StatusBadge } from '@/pages/admin/AdminDashboardPage';
import { logActivity, getSignedUrl, queueEmail } from '@/services/storage';
import { getErrorMessage, formatDateTime, formatMoney } from '@/lib/utils';
import { APPLICATION_STATUSES } from '@/lib/constants';
import type { PartnershipApplication } from '@/lib/types';

const STATUS_EMAIL_TEXT: Record<string, string> = {
  'New': 'we have received your partnership application and it has been registered in our system.',
  'Under Review': 'your application is currently under review. You will get a response or be contacted by our staff soon.',
  'Approved': 'we are delighted to inform you that your application has been approved. Our team will contact you shortly to discuss the next steps.',
  'Rejected': 'after careful consideration, we are unable to move forward with your application at this time. We thank you for your interest and encourage you to apply again in the future.',
  'Completed': 'this application has been completed. Thank you for your cooperation and for supporting modern agriculture in Rwanda.',
};

function queueStatusEmail(app: PartnershipApplication, status: string) {
  const text = STATUS_EMAIL_TEXT[status] ?? 'your application status has been updated.';
  queueEmail('partnership-status', `Application ${app.reference_number} — ${status}`, {
    to_email: app.email,
    name: app.full_name,
    reference_number: app.reference_number,
    status,
    message: `Dear ${app.full_name},\n\nThis is to confirm that your partnership application ${app.reference_number} is: ${status}. ${text}\n\nThank you for your cooperation.\n\nKind regards,\nHINGANEXUS Team`,
  });
}

export function AdminPartnershipsPage() {
  const { data: applications, loading, error } = useContent<PartnershipApplication>(
    'partnership_applications',
    { order: { column: 'created_at', ascending: false } }
  );
  const [rows, setRows] = useState<PartnershipApplication[]>([]);
  useEffect(() => setRows(applications), [applications]);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState<PartnershipApplication | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const filtered = rows.filter((a) => {
    const q = search.toLowerCase();
    const matchesSearch =
      a.full_name.toLowerCase().includes(q) ||
      a.reference_number.toLowerCase().includes(q) ||
      a.email.toLowerCase().includes(q) ||
      (a.organization ?? '').toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'All' || a.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const updateStatus = async (app: PartnershipApplication, status: string) => {
    setActionError(null);
    const { error: err } = await supabase
      .from('partnership_applications')
      .update({ status })
      .eq('id', app.id);
    if (err) {
      setActionError(getErrorMessage(err));
      return;
    }
    await logActivity('Status changed', 'partnership application', app.id, {
      reference: app.reference_number,
      from: app.status,
      to: status,
    });
    queueStatusEmail(app, status);
    setRows((r) => r.map((x) => (x.id === app.id ? { ...x, status: status as PartnershipApplication['status'] } : x)));
    if (selected?.id === app.id) setSelected({ ...selected, status: status as PartnershipApplication['status'] });
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-dark-900">Partnership Applications</h1>
        <p className="text-sm text-gray-500">Review, filter and manage incoming applications.</p>
      </div>

      <Toolbar search={search} onSearch={setSearch} placeholder="Search name, reference, email…">
        <div className="relative">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input !w-44 appearance-none pr-9"
            aria-label="Filter by status"
          >
            <option value="All">All statuses</option>
            {APPLICATION_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        </div>
      </Toolbar>

      {actionError && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{actionError}</p>
      )}

      {loading ? (
        <Spinner label="Loading applications…" />
      ) : error ? (
        <ErrorState message={error} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={search || statusFilter !== 'All' ? 'No matches found' : 'No applications yet'}
          description={
            search || statusFilter !== 'All'
              ? 'Try different filters.'
              : 'Partnership applications submitted from the website will appear here.'
          }
        />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[820px]">
            <thead className="border-b border-gray-100 bg-gray-50">
              <tr>
                <th className="table-th">Reference</th>
                <th className="table-th">Applicant</th>
                <th className="table-th">Contribution</th>
                <th className="table-th">Date</th>
                <th className="table-th">Status</th>
                <th className="table-th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((app) => (
                <tr key={app.id} className="hover:bg-gray-50/60">
                  <td className="table-td">
                    <span className="font-mono text-xs font-semibold text-primary-700">
                      {app.reference_number}
                    </span>
                  </td>
                  <td className="table-td">
                    <p className="font-semibold">{app.full_name}</p>
                    <p className="text-xs text-gray-500">
                      {[app.organization, app.country].filter(Boolean).join(' · ') || app.email}
                    </p>
                  </td>
                  <td className="table-td">
                    <p className="text-sm">{app.contribution_type}</p>
                    {app.financial_contribution ? (
                      <p className="text-xs text-gray-500">
                        {formatMoney(app.financial_contribution, app.currency)}
                      </p>
                    ) : null}
                  </td>
                  <td className="table-td whitespace-nowrap text-xs text-gray-500">
                    {formatDateTime(app.created_at)}
                  </td>
                  <td className="table-td">
                    <select
                      value={app.status}
                      onChange={(e) => updateStatus(app, e.target.value)}
                      className="rounded-full border-0 py-1 pl-3 pr-7 text-xs font-semibold focus:ring-2 focus:ring-primary-400"
                      style={{ backgroundColor: 'transparent' }}
                      aria-label={`Status for ${app.reference_number}`}
                    >
                      {APPLICATION_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <div className="mt-1"><StatusBadge status={app.status} /></div>
                  </td>
                  <td className="table-td">
                    <div className="flex justify-end">
                      <button
                        onClick={() => setSelected(app)}
                        className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-primary-600 hover:bg-primary-50"
                      >
                        <Eye className="h-4 w-4" /> View
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <ApplicationDetailModal
          application={selected}
          onClose={() => setSelected(null)}
          onUpdated={(updated) => {
            setRows((r) => r.map((x) => (x.id === updated.id ? updated : x)));
            setSelected(updated);
          }}
        />
      )}
    </div>
  );
}

function ApplicationDetailModal({
  application: app,
  onClose,
  onUpdated,
}: {
  application: PartnershipApplication;
  onClose: () => void;
  onUpdated: (a: PartnershipApplication) => void;
}) {
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSaved, setNotesSaved] = useState(false);
  const [docUrl, setDocUrl] = useState<string | null>(null);
  const [docError, setDocError] = useState<string | null>(null);
  const { register, handleSubmit } = useForm<{ admin_notes: string }>({
    defaultValues: { admin_notes: app.admin_notes ?? '' },
  });

  const saveNotes = async (values: { admin_notes: string }) => {
    setSavingNotes(true);
    setNotesSaved(false);
    const { data, error: err } = await supabase
      .from('partnership_applications')
      .update({ admin_notes: values.admin_notes || null })
      .eq('id', app.id)
      .select()
      .single();
    setSavingNotes(false);
    if (err || !data) {
      setDocError(getErrorMessage(err));
      return;
    }
    await logActivity('Added notes', 'partnership application', app.id, {
      reference: app.reference_number,
    });
    setNotesSaved(true);
    onUpdated(data as PartnershipApplication);
  };

  const downloadDocument = async () => {
    setDocError(null);
    if (!app.document_path) return;
    try {
      const url = await getSignedUrl('partnership-documents', app.document_path);
      setDocUrl(url);
      window.open(url, '_blank', 'noopener');
    } catch (err) {
      setDocError(getErrorMessage(err));
    }
  };

  return (
    <AdminModal title={`Application ${app.reference_number}`} onClose={onClose} wide>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <StatusBadge status={app.status} />
          <select
            value={app.status}
            onChange={(e) => {
              (async () => {
                const { error: err } = await supabase
                  .from('partnership_applications')
                  .update({ status: e.target.value })
                  .eq('id', app.id);
                if (!err) {
                  await logActivity('Status changed', 'partnership application', app.id, {
                    reference: app.reference_number,
                    to: e.target.value,
                  });
                  queueStatusEmail(app, e.target.value);
                  onUpdated({ ...app, status: e.target.value as PartnershipApplication['status'] });
                } else {
                  setDocError(getErrorMessage(err));
                }
              })();
            }}
            className="input !w-44 !py-2 text-sm"
            aria-label="Change status"
          >
            {APPLICATION_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="grid gap-4 rounded-xl bg-gray-50 p-5 sm:grid-cols-2">
          <Detail icon={Building2} label="Full Name" value={app.full_name} />
          <Detail icon={Building2} label="Organization" value={app.organization ?? '—'} />
          <Detail icon={Mail} label="Email" value={app.email} href={`mailto:${app.email}`} />
          <Detail icon={Phone} label="Phone" value={app.phone} href={`tel:${app.phone}`} />
          <Detail icon={Globe2} label="Country" value={app.country} />
          <Detail icon={FileText} label="Partnership Type" value={app.partnership_type} />
          <Detail icon={FileText} label="Contribution Type" value={app.contribution_type} />
          <Detail
            icon={FileText}
            label="Financial Contribution"
            value={app.financial_contribution ? formatMoney(app.financial_contribution, app.currency) : 'Not specified'}
          />
        </div>

        <div>
          <h3 className="label">Message</h3>
          <p className="whitespace-pre-line rounded-xl border border-gray-100 p-4 text-sm leading-relaxed text-gray-700">
            {app.message}
          </p>
        </div>

        <div>
          <h3 className="label">Supporting Document</h3>
          {app.document_path ? (
            <button
              onClick={downloadDocument}
              className="btn-outline !py-2.5"
            >
              <Download className="h-4 w-4" />
              Download {app.document_name ?? 'document'}
            </button>
          ) : (
            <p className="text-sm text-gray-500">No document attached.</p>
          )}
          {docError && <p className="error-text">{docError}</p>}
        </div>

        <form onSubmit={handleSubmit(saveNotes)}>
          <label htmlFor="notes" className="label">Internal Notes</label>
          <textarea
            id="notes"
            rows={3}
            className="input resize-y"
            placeholder="Private notes about this application…"
            {...register('admin_notes')}
          />
          <div className="mt-3 flex items-center gap-3">
            <button type="submit" disabled={savingNotes} className="btn-dark !py-2.5">
              {savingNotes ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : 'Save Notes'}
            </button>
            {notesSaved ? (
              <span className="text-xs font-medium text-primary-600">Notes saved</span>
            ) : null}
          </div>
        </form>

        <p className="text-xs text-gray-400">
          Submitted {formatDateTime(app.created_at)} · Last updated {formatDateTime(app.updated_at)}
        </p>
      </div>
    </AdminModal>
  );
}

function Detail({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: typeof Mail;
  label: string;
  value: string;
  href?: string;
}) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">{label}</p>
      {href ? (
        <a href={href} className="text-sm font-medium text-primary-600 hover:text-primary-700">
          {value}
        </a>
      ) : (
        <p className="text-sm font-medium text-dark-900">{value}</p>
      )}
    </div>
  );
}
