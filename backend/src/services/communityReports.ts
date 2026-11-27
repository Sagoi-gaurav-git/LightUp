import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { env } from '../config/env';
import type { Hazard } from './scoring/engine';
import type { RouteResult } from '../types';

let client: SupabaseClient | null = null;
if (env.supabaseUrl && env.supabaseSecretKey) {
  client = createClient(env.supabaseUrl, env.supabaseSecretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export interface CommunityHazardsResult {
  hazards: Hazard[];
  available: boolean;
  count: number;
}

// Only moderator-approved reports are considered. The server secret never reaches the browser.
export async function getApprovedCommunityHazards(routes: RouteResult[]): Promise<CommunityHazardsResult> {
  if (!client || routes.length === 0) return { hazards: [], available: false, count: 0 };
  const coords = routes.flatMap(route => route.geometry.coordinates);
  if (coords.length === 0) return { hazards: [], available: true, count: 0 };
  const lats = coords.map(c => c[1]);
  const lngs = coords.map(c => c[0]);
  const padLat = 0.002;
  const centerLat = (Math.min(...lats) + Math.max(...lats)) / 2;
  const padLng = 0.002 / Math.max(0.2, Math.cos(centerLat * Math.PI / 180));

  const { data, error } = await client.from('reports')
    .select('latitude,longitude,category')
    .eq('status', 'approved')
    .gte('latitude', Math.min(...lats) - padLat)
    .lte('latitude', Math.max(...lats) + padLat)
    .gte('longitude', Math.min(...lngs) - padLng)
    .lte('longitude', Math.max(...lngs) + padLng)
    .limit(500);
  if (error) {
    console.error('Could not load approved community reports:', error.message);
    return { hazards: [], available: false, count: 0 };
  }
  const rows = (data ?? []) as { latitude: number; longitude: number; category: string }[];
  const hazards: Hazard[] = rows
    .filter(row => row.category !== 'other')
    .map(row => ({
      lat: row.latitude,
      lng: row.longitude,
      severity: row.category === 'blocked_path' ? 2 : 1,
    }));
  return { hazards, available: true, count: hazards.length };
}
