import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { supabase } from '@/lib/supabase';
import { getErrorMessage } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

/** Generic hook fetching rows from a Supabase table with loading + error state. */
export function useContent<T>(
  table: string,
  query: {
    select?: string;
    filters?: Record<string, string | boolean | number>;
    order?: { column: string; ascending?: boolean };
    limit?: number;
  },
  deps: unknown[] = []
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const refetch = () => setReloadTick((n) => n + 1);

  const filterKey = JSON.stringify(query.filters);
  const orderKey = query.order ? `${query.order.column}:${query.order.ascending}` : '';

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      let builder = supabase
        .from(table)
        .select(query.select ?? '*');
      const filters = query.filters ?? {};
      for (const [key, value] of Object.entries(filters)) {
        builder = builder.eq(key, value);
      }
      if (query.order) {
        builder = builder.order(query.order.column, {
          ascending: query.order.ascending ?? false,
        });
      }
      if (query.limit) builder = builder.limit(query.limit);
      const { data: rows, error: err } = await builder;
      if (cancelled) return;
      if (err) {
        setError(getErrorMessage(err));
        setData([]);
      } else {
        setData((rows as T[]) ?? []);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table, query.select, filterKey, orderKey, query.limit, reloadTick, ...deps]);

  return { data, loading, error, refetch };
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-gray-500">
      <Loader2 className="h-8 w-8 animate-spin text-primary-400" />
      {label ? <p className="text-sm">{label}</p> : null}
    </div>
  );
}

export function ErrorState({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <div className="rounded-xl border border-red-100 bg-red-50 px-6 py-8 text-center">
      <p className="text-sm font-medium text-red-700">{message}</p>
      {retry ? (
        <button
          onClick={retry}
          className="mt-3 rounded-lg border border-red-200 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
        >
          Try again
        </button>
      ) : null}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-gray-200 bg-gray-50 px-6 py-14 text-center">
      {icon ? <div className="text-gray-300">{icon}</div> : null}
      <h3 className="font-display text-lg font-semibold text-dark-900">{title}</h3>
      {description ? <p className="max-w-md text-sm text-gray-500">{description}</p> : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}
