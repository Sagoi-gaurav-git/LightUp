
import { useEffect, useRef } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { APP_CONFIG } from '../../config/app';
import type { Place } from '../../types/geo';
import type { RouteResult } from '../../types/route';

type Props = {
  start: Place | null;
  end: Place | null;
  onMapClick: (lat: number, lng: number) => void;
  routes?: RouteResult[];
  selectedRouteId?: string | null;
  onMapError?: () => void;
};

const DEFAULT_CENTER: [number, number] = [72.5714, 23.0225];

function pin(color: string) {
  const el = document.createElement('div');
  el.className = 'dr-pin';
  el.style.background = color;
  return el;
}

export default function MapView({
  start,
  end,
  onMapClick,
  routes = [],
  selectedRouteId = null,
  onMapError,
}: Props) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);

  const markers = useRef<{
    s?: maplibregl.Marker;
    e?: maplibregl.Marker;
  }>({});

  const errRef = useRef(onMapError);
  errRef.current = onMapError;

  const clickRef = useRef(onMapClick);
  clickRef.current = onMapClick;

  const lastFittedRouteKey = useRef('');

  // Map initialization
  useEffect(() => {
    const m = new maplibregl.Map({
      container: box.current!,
      style: APP_CONFIG.mapStyleUrl,
      center: DEFAULT_CENTER,
      zoom: 12,
      minZoom: 3,
      maxZoom: 20,
    });

    map.current = m;

    m.scrollZoom.enable();
    m.dragPan.enable();
    m.doubleClickZoom.enable();
    m.touchZoomRotate.enable();
    m.keyboard.enable();

    m.addControl(
      new maplibregl.NavigationControl({
        showZoom: true,
        showCompass: false,
      }),
      'bottom-right'
    );

    m.on('error', () => errRef.current?.());

    m.on('click', e => {
      clickRef.current(e.lngLat.lat, e.lngLat.lng);
    });

    return () => {
      m.remove();
      map.current = null;
    };
  }, []);

  // Start and destination markers
  useEffect(() => {
    const m = map.current;
    if (!m) return;

    (['s', 'e'] as const).forEach(k => {
      const place = k === 's' ? start : end;

      markers.current[k]?.remove();
      markers.current[k] = undefined;

      if (place) {
        markers.current[k] = new maplibregl.Marker({
          element: pin(k === 's' ? '#F8FAFC' : '#818CF8'),
        })
          .setLngLat([place.lng, place.lat])
          .addTo(m);
      }
    });

    // Do not zoom to the straight start/end box while a route is being calculated.
    // The route-geometry effect below frames the actual walking route once it arrives.
    if (!(start && end) && (start || end)) {
      const p = (start ?? end)!;
      m.flyTo({
        center: [p.lng, p.lat],
        zoom: 15,
        essential: true,
      });
    }
  }, [start, end]);

  // Draw and highlight routes without changing map zoom
  useEffect(() => {
    const m = map.current;
    if (!m) return;

    const draw = () => {
      const ordered = [...routes].sort(
        (a, b) =>
          Number(a.id === selectedRouteId) -
          Number(b.id === selectedRouteId)
      );

      const fc = {
        type: 'FeatureCollection' as const,
        features: ordered.map(r => ({
          type: 'Feature' as const,
          properties: {
            selected: r.id === selectedRouteId,
          },
          geometry: r.geometry,
        })),
      };

      const src = m.getSource('routes') as
        | maplibregl.GeoJSONSource
        | undefined;

      if (src) {
        src.setData(fc);
        return;
      }

      m.addSource('routes', {
        type: 'geojson',
        data: fc,
      });

      m.addLayer({
        id: 'routes-glow',
        type: 'line',
        source: 'routes',
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-width': 14,
          'line-opacity': 0.22,
          'line-blur': 4,
          'line-color': [
            'case',
            ['get', 'selected'],
            '#6366F1',
            '#475569',
          ],
        },
      });

      m.addLayer({
        id: 'routes-line',
        type: 'line',
        source: 'routes',
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-width': [
            'case',
            ['get', 'selected'],
            6,
            4,
          ],
          'line-color': [
            'case',
            ['get', 'selected'],
            '#6366F1',
            '#475569',
          ],
        },
      });
    };

    if (m.isStyleLoaded()) {
      draw();
    } else {
      m.once('load', draw);
    }
  }, [routes, selectedRouteId]);

  // Fit the map only when genuinely new route geometry arrives.
  const routeKey = JSON.stringify(
    routes.map(r => ({
      id: r.id,
      coordinates: r.geometry.coordinates,
    }))
  );

  useEffect(() => {
    const m = map.current;

    if (!m || !routes.length || !routeKey) return;

    // Ignore route selection changes if geometry has not changed.
    if (lastFittedRouteKey.current === routeKey) return;

    lastFittedRouteKey.current = routeKey;

    const route =
      routes.find(r => r.id === selectedRouteId) ?? routes[0];

    const coordinates = route.geometry.coordinates.filter(
      ([lng, lat]) =>
        Number.isFinite(lng) &&
        Number.isFinite(lat) &&
        Math.abs(lng) <= 180 &&
        Math.abs(lat) <= 90
    ) as [number, number][];

    if (!coordinates.length) return;

    const bounds = new maplibregl.LngLatBounds(
      coordinates[0],
      coordinates[0]
    );

    coordinates.forEach(coord => bounds.extend(coord));

    m.fitBounds(bounds, {
      padding: {
        top: 260,
        bottom: 60,
        left: 40,
        right: 40,
      },
      maxZoom: 16,
      duration: 300,
    });
  }, [routeKey]);

  return <div ref={box} className="h-full w-full" />;
}
