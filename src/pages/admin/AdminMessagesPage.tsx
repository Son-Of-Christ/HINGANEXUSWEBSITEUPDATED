import { useEffect, useState } from 'react';
import { Loader2, Mail, MailOpen, Trash2, Reply, Send, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useContent, Spinner, ErrorState, EmptyState } from '@/hooks/useContent';
import { AdminModal, ConfirmDialog, Toolbar } from '@/components/admin/AdminUI';
import { queueEmail } from '@/services/storage';
import { getErrorMessage, formatDateTime } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { hasPermission } from '@/lib/permissions';
import type { ContactMessage } from '@/lib/types';

export function AdminMessagesPage() {
  const { profile } = useAuth();
  const canReply = hasPermission(profile, 'reply_email');
  const canDelete = hasPermission(profile, 'delete_content');
  const { data: messages, loading, error } = useContent<ContactMessage>('contact_messages', {
    order: { column: 'created_at', ascending: false },
  });
  const [rows, setRows] = useState<ContactMessage[]>([]);
  useEffect(() => setRows(messages), [messages]);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [viewing, setViewing] = useState<ContactMessage | null>(null);
  const [replying, setReplying] = useState<ContactMessage | null>(null);
  const [deleting, setDeleting] = useState<ContactMessage | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const filtered = rows.filter((m) => {
    const q = search.toLowerCase();
    const matchesSearch =
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.subject.toLowerCase().includes(q);
    const matchesFilter =
      filter === 'all' || (filter === 'unread' ? !m.is_read : m.is_read);
    return matchesSearch && matchesFilter;
  });

  const unreadCount = rows.filter((m) => !m.is_read).length;

  const markRead = async (message: ContactMessage, isRead: boolean) => {
    setActionError(null);
    const { error: err } = await supabase
      .from('contact_messages')
      .update({ is_read: isRead })
      .eq('id', message.id);
    if (err) {
      setActionError(getErrorMessage(err));
      return;
    }
    setRows((r) => r.map((x) => (x.id === message.id ? { ...x, is_read: isRead } : x)));
    setViewing((v) => (v && v.id === message.id ? { ...v, is_read: isRead } : v));
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    const { error: err } = await supabase.from('contact_messages').delete().eq('id', deleting.id);
    setBusy(false);
    if (err) {
      setActionError(getErrorMessage(err));
      setDeleting(null);
      return;
    }
    setRows((r) => r.filter((x) => x.id !== deleting.id));
    setDeleting(null);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-dark-900">Contact Messages</h1>
        <p className="text-sm text-gray-500">
          Messages sent through the website contact form.
          {unreadCount > 0 ? ` ${unreadCount} unread.` : ''}
        </p>
      </div>

      <Toolbar search={search} onSearch={setSearch} placeholder="Search messages…">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as typeof filter)}
          className="input !w-40"
          aria-label="Filter by read status"
        >
          <option value="all">All messages</option>
          <option value="unread">Unread</option>
          <option value="read">Read</option>
        </select>
      </Toolbar>

      {actionError && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{actionError}</p>
      )}

      {loading ? (
        <Spinner label="Loading messages…" />
      ) : error ? (
        <ErrorState message={error} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Mail className="h-10 w-10" />}
          title={search || filter !== 'all' ? 'No matches found' : 'No messages yet'}
          description={search || filter !== 'all' ? 'Try different filters.' : 'Messages from the contact form will appear here.'}
        />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead className="border-b border-gray-100 bg-gray-50">
              <tr>
                <th className="table-th">From</th>
                <th className="table-th">Subject</th>
                <th className="table-th">Received</th>
                <th className="table-th">Status</th>
                <th className="table-th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((message) => (
                <tr key={message.id} className={message.is_read ? 'hover:bg-gray-50/60' : 'bg-primary-50/30 hover:bg-primary-50/60'}>
                  <td className="table-td">
                    <div className="flex items-center gap-2">
                      {message.is_read ? null : <span className="h-2 w-2 shrink-0 rounded-full bg-primary-400" />}
                      <div className="min-w-0">
                        <p className="max-w-[180px] truncate font-semibold">{message.name}</p>
                        <p className="max-w-[180px] truncate text-xs text-gray-400">{message.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="table-td">
                    <p className="max-w-[240px] truncate">{message.subject}</p>
                  </td>
                  <td className="table-td whitespace-nowrap text-xs text-gray-500">
                    {formatDateTime(message.created_at)}
                  </td>
                  <td className="table-td">
                    <span className={`badge ${message.is_read ? 'bg-gray-100 text-gray-500' : 'bg-primary-50 text-primary-700'}`}>
                      {message.is_read ? 'Read' : 'Unread'}
                    </span>
                  </td>
                  <td className="table-td">
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => setViewing(message)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-primary-50 hover:text-primary-600"
                        aria-label={`View message from ${message.name}`}
                      >
                        <MailOpen className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleting(message)}
                        disabled={!canDelete}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"
                        aria-label={`Delete message from ${message.name}`}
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

      {viewing && (
        <AdminModal title="Message Details" onClose={() => setViewing(null)} wide>
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">From</p>
                <p className="mt-1 font-semibold text-dark-900">{viewing.name}</p>
                <p className="text-sm text-gray-500">{viewing.email}</p>
                {viewing.phone ? <p className="text-sm text-gray-500">{viewing.phone}</p> : null}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">Received</p>
                <p className="mt-1 text-sm text-gray-600">{formatDateTime(viewing.created_at)}</p>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">Subject</p>
              <p className="mt-1 font-semibold text-dark-900">{viewing.subject}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">Message</p>
              <p className="mt-2 whitespace-pre-wrap rounded-xl bg-gray-50 p-4 text-sm leading-relaxed text-gray-700">
                {viewing.message}
              </p>
            </div>
            <div className="flex flex-wrap justify-end gap-3 pt-2">
              {canReply ? (
                <button
                  onClick={() => setReplying(viewing)}
                  className="btn-outline !py-2.5 text-sm"
                >
                  <Reply className="h-4 w-4" /> Reply by Email
                </button>
              ) : null}
              <button
                onClick={() => markRead(viewing, !viewing.is_read)}
                className="btn border border-gray-200 !py-2.5 text-sm text-gray-600 hover:bg-gray-50"
              >
                {viewing.is_read ? <><Mail className="h-4 w-4" /> Mark Unread</> : <><MailOpen className="h-4 w-4" /> Mark Read</>}
              </button>
            </div>
          </div>
        </AdminModal>
      )}

      {replying && (
        <ReplyModal
          message={replying}
          onClose={() => setReplying(null)}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete message"
          message={`Delete the message from ${deleting.name}? This cannot be undone.`}
          busy={busy}
          onCancel={() => setDeleting(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}

function ReplyModal({
  message,
  onClose,
}: {
  message: ContactMessage;
  onClose: () => void;
}) {
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async () => {
    if (!body.trim()) return;
    setSending(true);
    setError(null);
    const html = `
      <p>${body.replace(/\n/g, '<br/>')}</p>
      <hr/>
      <p style="color:#666"><strong>Your message to HINGANEXUS:</strong></p>
      <p style="color:#666;white-space:pre-wrap">${message.message.replace(/\n/g, '<br/>')}</p>
      <p style="color:#888;font-size:12px">Sent by the HINGANEXUS team via hinganexus.com</p>
    `;
    await queueEmail('reply', `Re: ${message.subject}`, {
      to_email: message.email,
      name: message.name,
      message: body,
      subject_line: message.subject,
      email_html: html,
    });
    setSending(false);
    setSent(true);
    setTimeout(onClose, 1600);
  };

  return (
    <AdminModal title={`Reply to ${message.name}`} onClose={onClose} wide>
      <div className="space-y-4">
        <p className="text-sm text-gray-500">
          Your reply will be emailed to <strong>{message.email}</strong> from
          hinganexus@gmail.com within about a minute.
        </p>
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">Original message</p>
          <p className="mt-1 max-h-32 overflow-y-auto whitespace-pre-wrap rounded-xl bg-gray-50 p-4 text-sm text-gray-700">
            {message.message}
          </p>
        </div>
        <div>
          <label htmlFor="reply-body" className="label">Your reply</label>
          <textarea
            id="reply-body"
            rows={6}
            className="input resize-y"
            placeholder={`Dear ${message.name},\n\nThank you for contacting HINGANEXUS…`}
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
        </div>
        {error && <p className="error-text">{error}</p>}
        <div className="flex items-center justify-end gap-3">
          {sent ? (
            <span className="flex items-center gap-1.5 text-sm font-medium text-primary-600">
              <CheckCircle2 className="h-4 w-4" /> Reply queued — it will arrive shortly.
            </span>
          ) : null}
          <button onClick={onClose} className="btn border border-gray-200 !py-2.5 text-sm text-gray-600 hover:bg-gray-50">
            Close
          </button>
          <button
            onClick={send}
            disabled={sending || !body.trim() || sent}
            className="btn-primary !py-2.5 text-sm"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Send Reply
          </button>
        </div>
      </div>
    </AdminModal>
  );
}
