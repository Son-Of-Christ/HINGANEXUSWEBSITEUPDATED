import type { ReactNode } from 'react';
import { MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useBazaT } from '@/baza/i18n';
import { ChatInbox } from '@/baza/components/ChatInbox';
import { ChatWindow } from '@/baza/components/ChatWindow';
import type { BazaAccount, ConversationItem } from '@/baza/types';

export function MessagesPanel({
  account,
  items,
  activeId,
  onSelect,
  emptyText,
  headerActionFor,
  onRateItem,
}: {
  account: BazaAccount;
  items: ConversationItem[];
  activeId: string | null;
  onSelect: (id: string | null) => void;
  emptyText: string;
  headerActionFor?: (item: ConversationItem) => ReactNode;
  onRateItem?: (item: ConversationItem) => void;
}) {
  const { t } = useBazaT();
  const active = items.find((i) => i.conversation.id === activeId) ?? null;

  return (
    <div className="grid h-[calc(100dvh-8.5rem)] min-h-[480px] overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm lg:grid-cols-[360px_1fr]">
      <aside className={cn('min-h-0 flex-col border-r border-gray-100', active ? 'hidden lg:flex' : 'flex')}>
        <div className="border-b border-gray-100 px-4 py-3.5">
          <h2 className="font-display text-base font-semibold text-dark-900">{t('inbox')}</h2>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <ChatInbox items={items} activeId={activeId} onSelect={onSelect} emptyText={emptyText} onRate={onRateItem} />
        </div>
      </aside>

      <section className={cn('min-h-0', active ? 'block' : 'hidden lg:block')}>
        {active ? (
          <ChatWindow
            key={active.conversation.id}
            conversationId={active.conversation.id}
            me={{ id: account.id, name: account.full_name, avatar: account.avatar_url }}
            other={{ name: active.name, avatar: active.avatar }}
            otherSubtitle={active.subtitle}
            onBack={() => onSelect(null)}
            headerAction={headerActionFor?.(active)}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center bg-[#EEF3EF] p-8 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-primary-500 shadow-sm">
              <MessageCircle className="h-8 w-8" />
            </span>
            <p className="mt-4 text-sm text-gray-500">{t('selectConversation')}</p>
          </div>
        )}
      </section>
    </div>
  );
}
