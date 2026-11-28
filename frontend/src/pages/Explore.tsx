import { useState, useCallback, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { LocateFixed, ArrowLeft, Footprints, AlertTriangle, Moon, Sun } from 'lucide-react';
import Logo from '../components/Logo';
import MapView from '../components/map/MapView';
import PlaceSearch from '../components/PlaceSearch';
import RouteList from '../components/RouteList';
import LightingLegend from '../components/LightingLegend';
import { useGeolocation } from '../hooks/useGeolocation';
import { useRoutes } from '../hooks/useRoutes';
import type { Place } from '../types/geo';
import { useTheme } from '../context/ThemeContext';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

export default function Explore() {
  const { theme, toggleTheme } = useTheme();
  const { user, signOut } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => {
    let active = true;
    if (!user || !supabase) { setIsAdmin(false); return; }
    supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
      .then(({ data }) => { if (active) setIsAdmin(data?.role === 'admin'); });
    return () => { active = false; };
  }, [user]);
  const [start, setStart] = useState<Place | null>(null);
  const [end, setEnd] = useState<Place | null>(null);
  const [mapError, setMapError] = useState(false);
  const [showLamps, setShowLamps] = useState(true);
  const routing = useRoutes();
  const { clear } = routing;

  // Changing a point invalidates old routes.
  const pickStart = useCallback((p: Place) => { setStart(p); clear(); }, [clear]);
  const pickEnd = useCallback((p: Place) => { setEnd(p); clear(); }, [clear]);
  const { locate, loading, error } = useGeolocation(pickStart);

  // Ask for location when Explore opens so the map starts near the user.
  // If permission is denied, the user can still search for or select a start point.
  const autoLocateRequested = useRef(false);
  useEffect(() => {
    if (autoLocateRequested.current) return;
    autoLocateRequested.current = true;
    locate();
  }, [locate]);

  const onMapError = useCallback(() => setMapError(true), []);

  // Tap the map: fills start first, then destination.
  const handleMapClick = (lat: number, lng: number) => {
    const p = { label: 'Dropped pin', lat, lng };
    if (!start) pickStart(p); else pickEnd(p);
  };

  return (
    <div className="relative h-screen w-screen">
      <MapView start={start} end={end} onMapClick={handleMapClick} onMapError={onMapError}
        routes={routing.data?.routes} selectedRouteId={routing.selectedId}
        lamps={routing.data?.lamps} hazards={routing.data?.hazards} showLamps={showLamps} />

      <div className="panel absolute left-3 right-3 top-3 max-h-[88vh] max-w-sm overflow-y-auto rounded-2xl md:left-4 md:top-4">
        <div className="flex items-center justify-between border-b hairline px-4 py-2">
          <Link to="/" aria-label="LightUp home"><Logo size={46} /></Link>
          <div className="flex items-center gap-2">
            <button type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} className="flex h-8 w-8 items-center justify-center rounded-lg border hairline text-ink transition hover:border-accent hover:text-accent">
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <Link to="/reports" className="text-xs text-muted hover:text-ink">Reports</Link>
            {isAdmin && <Link to="/admin" className="text-xs text-accent hover:underline">Admin</Link>}
            {user ? <button onClick={() => void signOut()} className="text-xs text-muted hover:text-ink">Sign out</button> : <Link to="/auth" className="text-xs text-accent hover:underline">Sign in</Link>}
            <Link to="/" className="flex items-center gap-1 text-xs text-muted hover:text-ink"><ArrowLeft size={13} />Home</Link>
          </div>
        </div>

        <div className="space-y-3 p-4">
          <div className="flex gap-3">
            {/* start-to-destination timeline */}
            <div className="flex flex-col items-center pt-3.5">
              <span className="h-3 w-3 rounded-full border-2 border-ink bg-bg" />
              <span className="my-1 w-px flex-1 bg-accent/30" />
              <span className="h-3 w-3 rounded-full bg-accent shadow-[0_0_12px_rgb(var(--color-accent)/.8)]" />
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <PlaceSearch placeholder="Start location" value={start} onSelect={pickStart} />
              <PlaceSearch placeholder="Where to?" value={end} onSelect={pickEnd} />
            </div>
          </div>

          <button onClick={locate} disabled={loading}
            className="flex items-center gap-1.5 text-xs font-medium text-accent hover:underline disabled:opacity-60">
            <LocateFixed size={14} />{loading ? 'Locating…' : 'Use my location as start'}
          </button>
          {error && <p className="text-xs text-warn">{error}</p>}

          <button onClick={() => start && end && routing.search(start, end)} disabled={!start || !end || routing.loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-accent py-3 text-sm font-semibold text-onaccent transition-all duration-500 hover:shadow-[0_0_32px_-4px_rgb(var(--glow)/.7)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:shadow-none">
            <Footprints size={16} />{routing.loading ? 'Finding routes…' : 'Find walking routes'}
          </button>
          {routing.error && <p role="alert" className="rounded-md bg-hazard/10 px-2 py-1.5 text-xs text-hazard">{routing.error}</p>}
          {routing.data && <LightingLegend data={routing.data} show={showLamps} onToggle={setShowLamps} />}
          {routing.data && <RouteList data={routing.data} selectedId={routing.selectedId} onSelect={routing.setSelectedId} />}
          {!routing.data && !routing.error && <p className="text-[11px] text-muted">Tip: you can also tap the map to drop a start, then a destination.</p>}
        </div>
      </div>

      {mapError && (
        <div role="status" className="absolute bottom-8 left-1/2 flex max-w-sm -translate-x-1/2 items-center gap-2 rounded-lg panel border-warn/40 px-3 py-2 text-xs text-warn">
          <AlertTriangle size={14} className="shrink-0" />Some map tiles failed to load. Check your internet connection or ad blocker, then refresh.
        </div>
      )}
      <p className="absolute bottom-1 left-2 text-[10px] text-muted">© OpenStreetMap contributors · OpenFreeMap · Photon</p>
    </div>
  );
}
