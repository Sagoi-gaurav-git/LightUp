import { useState, useCallback } from 'react';
import type { Place } from '../types/geo';

// Wraps the browser GPS API. Location is requested only when the user clicks.
export function useGeolocation(onFound: (p: Place) => void) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const locate = useCallback(() => {
    if (!navigator.geolocation) { setError('Location is not supported on this device. Please search for a start point.'); return; }
    setLoading(true); setError(null);
    navigator.geolocation.getCurrentPosition(
      pos => { setLoading(false); onFound({ label: 'My location', lat: pos.coords.latitude, lng: pos.coords.longitude }); },
      err => {
        setLoading(false);
        setError(err.code === err.PERMISSION_DENIED
          ? 'Location permission was denied. You can type a start point instead.'
          : 'Could not get your location. You can type a start point instead.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, [onFound]);

  return { locate, loading, error };
}
