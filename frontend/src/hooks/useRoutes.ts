import { useState, useCallback } from 'react';
import { calculateRoutes } from '../services/routeApi';
import type { Place } from '../types/geo';
import type { RoutesResponse } from '../types/route';

// Holds loading / error / result state for one route search.
export function useRoutes() {
  const [data, setData] = useState<RoutesResponse | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = useCallback(async (start: Place, end: Place) => {
    setLoading(true); setError(null);
    try { const r = await calculateRoutes(start, end); setData(r); setSelectedId(r.routes[0]?.id ?? null); }
    catch (e) { setData(null); setError((e as Error).message); }
    finally { setLoading(false); }
  }, []);

  const clear = useCallback(() => { setData(null); setSelectedId(null); setError(null); }, []);
  return { data, selectedId, setSelectedId, loading, error, search, clear };
}
