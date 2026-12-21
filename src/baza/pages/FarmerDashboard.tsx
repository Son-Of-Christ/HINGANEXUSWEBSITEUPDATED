import { useEffect, useState } from 'react';
import { MessageCircle, Search, Star, UserRound } from 'lucide-react';
import { useBazaT } from '@/baza/i18n';
import { DashboardShell, type ShellTab } from '@/baza/components/DashboardShell';
import { AgronomistDirectory } from '@/baza/components/AgronomistDirectory';
import { MessagesPanel } from '@/baza/components/MessagesPanel';
import { BazaProfileForm } from '@/baza/components/BazaProfileForm';
import { RateModal, type RateTarget } from '@/baza/components/RateModal';
import { useConversations } from '@/baza/useConversations';
import { fetchAgronomists, fetchUnratedAgronomists, startConversation } from '@/baza/api';
import type { AgronomistProfile, BazaAccount } from '@/baza/types';

type Tab = 'find' | 'messages' | 'profile';

function skipKey(uid: string) {
  return `baza_rating_skip_${uid}`;
}

function readSkipped(uid: string): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(skipKey(uid)) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function FarmerDashboard({
  account,
  initialConversation,
  onLogout,
  onProfileSaved,
}: {
  account: BazaAccount;
  initialConversation: string | null;
  onLogout: () => void;
  onProfileSaved: () => void;
}) {
  const { t } = useBazaT();
  const [tab, setTab] = useState<Tab>(initialConversation ? 'messages' : 'find');
  const [activeId, setActiveId] = useState<string | null>(initialConversation);

  const { items, reload, openAndMarkRead } = useConversations(account);
  const unread = items.reduce((n, i) => n + i.unread, 0);

  // Opening the dashboard straight into a conversation (email link) marks it read.
  useEffect(() => {
    if (initialConversation) openAndMarkRead(initialConversation);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialConversation]);
  const [agronomists, setAgronomists] = useState<AgronomistProfile[]>([]);
  const [agroLoading, setAgroLoading] = useState(true);
  const [agroError, setAgroError] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rateTarget, setRateTarget] = useState<RateTarget | null>(null);
  const [reminder, setReminder] = useState<RateTarget | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAgronomists()
      .then(setAgronomists)
      .catch(() => setAgroError(true))
      .finally(() => setAgroLoading(false));
  }, []);

  const chatWith = async (a: AgronomistProfile) => {
    setBusyId(a.id);
    setError(null);
    try {
      const id = await startConversation(account.id, a.id);
      await reload();
      openAndMarkRead(id);
      setActiveId(id);
      setTab('messages');
    } catch {
      setError(t('genericError'));
    } finally {
      setBusyId(null);
    }
  };

  const requestLogout = async () => {
    try {
      const skipped = new Set(readSkipped(account.id));
      const pending = (await fetchUnratedAgronomists(account.id)).filter((a) => !skipped.has(a.id));
      if (pending.length > 0) {
        setReminder(pending[0]);
        return;
      }
    } catch {
      /* never block logout on the reminder lookup */
    }
    onLogout();
  };

  const skipReminder = () => {
    if (reminder) localStorage.setItem(skipKey(account.id), JSON.stringify([...readSkipped(account.id), reminder.id]));
    onLogout();
  };

  const tabs: ShellTab<Tab>[] = [
    { id: 'find', label: t('findAgronomists'), icon: Search },
    { id: 'messages', label: t('messages'), icon: MessageCircle, badge: unread || undefined },
    { id: 'profile', label: t('profile'), icon: UserRound },
  ];

  return (
    <DashboardShell account={account} tabs={tabs} tab={tab} onTab={setTab} onLogout={requestLogout}>
      {error ? <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p> : null}

      {tab === 'find' ? (
        <>
          <div className="mb-6">
            <h1 className="font-display text-2xl font-bold text-dark-900">{t('findAgronomists')}</h1>
            <p className="mt-1 text-sm text-gray-500">{t('heroText')}</p>
          </div>
          {agroError ? (
            <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{t('genericError')}</p>
          ) : (
            <AgronomistDirectory agronomists={agronomists} loading={agroLoading} onChat={chatWith} busyId={busyId} />
          )}
        </>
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
          emptyText={t('noConversationsFarmer')}
          onRateItem={(item) =>
            setRateTarget({ id: item.conversation.agronomist_id, full_name: item.name, avatar_url: item.avatar })
          }
          headerActionFor={(item) => (
            <button
              onClick={() =>
                setRateTarget({ id: item.conversation.agronomist_id, full_name: item.name, avatar_url: item.avatar })
              }
              className="flex items-center gap-1.5 rounded-lg border border-accent/40 bg-accent/10 px-3 py-1.5 text-xs font-semibold text-[#8A6D2B] transition-colors hover:bg-accent/20"
            >
              <Star className="h-3.5 w-3.5 fill-accent text-accent" />
              {t('rateAgronomist')}
            </button>
          )}
        />
      ) : null}

      {tab === 'profile' ? <BazaProfileForm account={account} agronomist={null} onSaved={onProfileSaved} /> : null}

      {rateTarget ? <RateModal target={rateTarget} onDone={() => setRateTarget(null)} /> : null}
      {reminder ? (
        <RateModal target={reminder} reminder onDone={onLogout} onSkip={skipReminder} onLater={onLogout} />
      ) : null}
    </DashboardShell>
  );
}
