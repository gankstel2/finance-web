import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';

export function useFetch<T = any>(path: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [meta, setMeta] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(() => {
    if (!path) return;
    setLoading(true);
    setError(null);
    api
      .get(path)
      .then((r) => {
        setData(r.data);
        setMeta(r.meta ?? null);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [path]);

  useEffect(() => {
    reload();
  }, [reload]);

  const mutate = useCallback((next: T) => setData(next), []);

  return { data, meta, loading, error, reload, mutate };
}
