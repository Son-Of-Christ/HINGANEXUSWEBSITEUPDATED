import { useEffect, useState } from 'react';
import { AlertTriangle, LayoutDashboard, MessageCircle, MessagesSquare, Star, UserRound, Users, type LucideIcon } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatDate } from '@/lib/utils';
import { useBazaT } from '@/baza/i18n';
import { DashboardShell, type ShellTab } from '@/baza/components/DashboardShell';
import { MessagesPanel } from '@/baza/components/MessagesPanel';
import { BazaProfileForm } from '@/baza/components/BazaProfileForm';
import { Avatar, Stars } from '@/baza/components/bits';
import { useConversations } from '@/baza/useConversations';
import type { AgronomistProfile, BazaAccount, BazaReview } from '@/baza/types';

type Tab = 'overview' | 'messages' | 'profile';

export function AgronomistDashboard({
  account,
  agronomist,
  initialConversation,
  onLogout,
  onProfileSaved,
}: {
  account: BazaAccount;
  agronomist: AgronomistProfile;
  initialConversation: string | null;
  onLogout: () => void;
  onProfileSaved: () => void;
}) {
  const { t } = useBazaT();
  const [tab, setTab] = useState<Tab>(initialConversation ? 'messages' : 'overview');
  const [activeId, setActiveId] = useState<string | null>(initialConversation);
  const [reviews, setReviews] = useState<BazaReview[]>([]);
  const { items, reload, openAndMarkRead } = useConversations(account);
  const unread = items.reduce((n, i) => n + i.unread, 0);
  const helped = items.filter((i) => i.conversation.agronomist_replied).length;

  // Opening the dashboard straight into a conversation (email link) marks it read.
  useEffect(() => {
    if (initialConversation) openAndMarkRead(initialConversation);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialConversation]);

  useEffect(() => {
    supabase
      .from('baza_reviews')
      .select('*')
      .eq('agronomist_id', agronomist.id)
      .order('created_at', { ascending: false })
      .limit(20)
      .then(({ data }) => setReviews((data as BazaReview[]) ?? []));
  }, [agronomist.id]);

  const tabs: ShellTab<Tab>[] = [
    { id: 'overview', label: t('overview'), icon: LayoutDashboard },
    { id: 'messages', label: t('messages'), icon: MessageCircle, badge: unread || undefined },
    { id: 'profile', label: t('profile'), icon: UserRound },
  ];

  const openChat = (id: string) => {
    openAndMarkRead(id);
    setActiveId(id);
    setTab('messages');
  };

  return (
    <DashboardShell account={account} tabs={tabs} tab={tab} onTab={setTab} onLogout={onLogout}>
      {!agronomist.is_verified ? (
        <p className="mb-5 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          {t('pendingVerification')}
        </p>
      ) : null}

      {tab === 'overview' ? (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-dark-900">
              {t('dashboard')} — {account.full_name}
            </h1>
            <p className="mt-1 text-sm text-gray-500">{agronomist.title ?? agronomist.specialization}</p>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard icon={MessagesSquare} label={t('consultations')} value={items.length} />
            <StatCard icon={Users} label={t('uniqueUsers')} value={helped} />
            <StatCard icon={MessageCircle} label={t('unreadMessages')} value={unread} highlight={unread > 0} />
            <StatCard
              icon={Star}
              label={t('avgRating')}
              value={agronomist.rating_count ? Number(agronomist.rating_avg).toFixed(1) : '—'}
              hint={t('reviewsCount', { n: agronomist.rating_count })}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <h2 className="font-display text-base font-semibold text-dark-900">{t('inbox')}</h2>
              {items.length === 0 ? (
                <p className="mt-4 text-sm text-gray-500">{t('noConversations')}</p>
              ) : (
                <ul className="mt-3 divide-y divide-gray-50">
                  {items.slice(0, 6).map((item) => (
                    <li key={item.conversation.id}>
                      <button
                        onClick={() => openChat(item.conversation.id)}
                        className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left hover:bg-gray-50"
                      >
                        <Avatar name={item.name} src={item.avatar} size={38} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-dark-900">{item.name}</span>
                          <span className="block truncate text-xs text-gray-500">{item.conversation.last_message_preview}</span>
                        </span>
                        {item.unread ? (
                          <span className="rounded-full bg-primary-400 px-2 py-0.5 text-[11px] font-bold text-white">{item.unread}</span>
                        ) : null}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <h2 className="font-display text-base font-semibold text-dark-900">{t('recentReviews')}</h2>
              {reviews.length === 0 ? (
                <p className="mt-4 text-sm text-gray-500">{t('noReviews')}</p>
              ) : (
                <ul className="mt-3 space-y-4">
                  {reviews.map((r) => (
                    <li key={r.id} className="border-b border-gray-50 pb-4 last:border-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <Stars value={r.rating} />
                        <span className="text-xs text-gray-400">{formatDate(r.created_at)}</span>
                      </div>
                      {r.comment ? <p className="mt-1.5 text-sm text-gray-700">{r.comment}</p> : null}
                      <p className="mt-1 text-xs font-medium text-gray-500">— {r.reviewer_name ?? '—'}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      ) : null}

      {tab === 'messages' ? (
        <MessagesPanel
          account={account}
          items={items}
          activeId={activeId}
          onSelect={(id) => {
            if (id) openAndMarkRead(id);
            setActiveId(id);
          }}
          emptyText={t('noConversations')}
        />
      ) : null}

      {tab === 'profile' ? (
        <BazaProfileForm account={account} agronomist={agronomist} onSaved={onProfileSaved} />
      ) : null}
    </DashboardShell>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  highlight = false,
}: {
  icon: LucideIcon;
  label: string;
  value: number | string;
  hint?: string;
  highlight?: boolean;
}) {
  return (
    <div className={`rounded-2xl border bg-white p-5 shadow-sm ${highlight ? 'border-primary-200' : 'border-gray-100'}`}>
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-4 font-display text-2xl font-bold text-dark-900">{value}</p>
      <p className="text-xs font-medium text-gray-500">{label}</p>
      {hint ? <p className="mt-0.5 text-[11px] text-gray-400">{hint}</p> : null}
    </div>
  );
}
