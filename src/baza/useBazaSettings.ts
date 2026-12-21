import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { BazaSettings } from '@/baza/types';

export function useBazaSettings() {
  const [settings, setSettings] = useState<BazaSettings | null>(null);
  useEffect(() => {
    let cancelled = false;
    supabase
      .from('baza_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle()
      .then(({ data }) => {
        if (!cancelled) setSettings((data as BazaSettings) ?? null);
      });
    return () => {
      cancelled = true;
    };
  }, []);
  return settings;
}
