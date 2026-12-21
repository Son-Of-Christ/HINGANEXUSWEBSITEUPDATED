import { Mic, Image as ImageIcon, MessageCircle, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useBazaT } from '@/baza/i18n';
import { Avatar, formatChatDay, formatChatTime } from '@/baza/components/bits';
import type { ConversationItem } from '@/baza/types';

export function ChatInbox({
  items,
  activeId,
  onSelect,
  emptyText,
  onRate,
}: {
  items: ConversationItem[];
  activeId: string | null;
  onSelect: (id: string) => void;
  emptyText: string;
  onRate?: (item: ConversationItem) => void;
}) {
  const { t } = useBazaT();

  if (items.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-50 text-primary-500">
          <MessageCircle className="h-7 w-7" />
        </span>
        <p className="mt-4 font-display text-sm font-semibold text-dark-900">{t('noConversations')}</p>
        <p className="mt-1 text-xs text-gray-500">{emptyText}</p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-gray-100">
      {items.map((item) => {
        const c = item.conversation;
        const isToday = formatChatDay(c.last_message_at, t) === t('today');
        const preview = c.last_message_preview ?? '';
        return (
          <li key={c.id}>
            <button
              onClick={() => onSelect(c.id)}
              className={cn(
                'flex w-full items-center gap-3 px-4 py-3 text-left transition-colors',
                activeId === c.id ? 'bg-primary-50' : 'hover:bg-gray-50'
              )}
            >
              <Avatar name={item.name} src={item.avatar} size={46} />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-dark-900">{item.name}</p>
                  <span className={cn('shrink-0 text-[11px]', item.unread ? 'font-semibold text-primary-600' : 'text-gray-400')}>
                    {isToday ? formatChatTime(c.last_message_at) : formatChatDay(c.last_message_at, t)}
                  </span>
                </div>
                <div className="mt-0.5 flex items-center justify-between gap-2">
                  <p className={cn('flex min-w-0 items-center gap-1 truncate text-xs', item.unread ? 'font-medium text-dark-900' : 'text-gray-500')}>
                    {preview === '[Voice note]' ? (
                      <>
                        <Mic className="h-3.5 w-3.5 shrink-0" /> {t('voiceNote')}
                      </>
                    ) : preview === '[Photo]' ? (
                      <>
                        <ImageIcon className="h-3.5 w-3.5 shrink-0" /> {t('photo')}
                      </>
                    ) : (
                      <span className="truncate">{preview || item.subtitle}</span>
                    )}
                  </p>
                  {item.unread > 0 ? (
                    <span className="flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-primary-400 px-1.5 text-[11px] font-bold text-white">
                      {item.unread > 99 ? '99+' : item.unread}
                    </span>
                  ) : null}
                </div>
                {onRate ? (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRate(item);
                    }}
                    className="mt-1.5 flex items-center gap-1 rounded-md bg-accent/10 px-2 py-0.5 text-[11px] font-semibold text-[#8A6D2B] transition-colors hover:bg-accent/20"
                  >
                    <Star className="h-3 w-3 fill-accent text-accent" /> {t('rateAgronomist')}
                  </button>
                ) : null}
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
