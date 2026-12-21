import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { AgronomistProfile, BazaAccount } from '@/baza/types';

/** Loads the signed-in user's BazaAgronome account (and agronomist profile, if any). */
export function useBazaAccount() {
  const { user, loading: authLoading } = useAuth();
  const [account, setAccount] = useState<BazaAccount | null>(null);
  const [agronomist, setAgronomist] = useState<AgronomistProfile | null>(null);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const reload = useCallback(() => setTick((n) => n + 1), []);
  const userId = user?.id ?? null;

  useEffect(() => {
    if (!userId) {
      setAccount(null);
      setAgronomist(null);
      return;
    }
    let cancelled = false;
    (async () => {
      const { data } = await supabase.from('baza_accounts').select('*').eq('id', userId).maybeSingle();
      let agro: AgronomistProfile | null = null;
      if (data?.account_type === 'agronomist') {
        const res = await supabase.from('agronomist_profiles').select('*').eq('id', userId).maybeSingle();
        agro = (res.data as AgronomistProfile) ?? null;
      }
      if (cancelled) return;
      setAccount((data as BazaAccount) ?? null);
      setAgronomist(agro);
      setLoadedFor(userId);
      if (data) {
        await supabase.from('baza_accounts').update({ last_seen_at: new Date().toISOString() }).eq('id', userId);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId, tick]);

  const loading = authLoading || (userId !== null && loadedFor !== userId);
  return { user, account: userId ? account : null, agronomist: userId ? agronomist : null, loading, reload };
}
