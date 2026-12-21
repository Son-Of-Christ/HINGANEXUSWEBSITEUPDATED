import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { fetchConversationItems, markConversationRead } from '@/baza/api';
import type { BazaAccount, ConversationItem } from '@/baza/types';

/** My conversation list, kept live through realtime updates. */
export function useConversations(account: BazaAccount) {
  const [items, setItems] = useState<ConversationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const reload = useCallback(async () => {
    try {
      setItems(await fetchConversationItems(account));
      setError(false);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [account]);

  // Clears the unread badge immediately (local state) and on the server, so the
  // notification areas on both dashboards update the instant a chat is opened.
  const openAndMarkRead = useCallback(
    (conversationId: string) => {
      setItems((prev) =>
        prev.map((i) =>
          i.conversation.id === conversationId
            ? {
                ...i,
                unread: 0,
                conversation:
                  account.account_type === 'farmer'
                    ? { ...i.conversation, farmer_unread: 0 }
                    : { ...i.conversation, agronomist_unread: 0 },
              }
            : i
        )
      );
      markConversationRead(conversationId).catch(() => undefined);
    },
    [account.account_type]
  );

  useEffect(() => {
    reload();
    const column = account.account_type === 'farmer' ? 'farmer_id' : 'agronomist_id';
    const channel = supabase
      .channel(`baza-inbox-${account.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'baza_conversations', filter: `${column}=eq.${account.id}` },
        () => reload()
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [account, reload]);

  return { items, loading, error, reload, openAndMarkRead };
}
