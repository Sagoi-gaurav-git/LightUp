
import { useEffect, useRef } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { APP_CONFIG } from '../../config/app';
import type { Place } from '../../types/geo';
import type { Lamp, MapHazard, RouteResult } from '../../types/route';

type Props = {
  start: Place | null;
  end: Place | null;
  onMapClick: (lat: number, lng: number) => void;
  routes?: RouteResult[];
  selectedRouteId?: string | null;
  onMapError?: () => void;
  lamps?: Lamp[];
  hazards?: MapHazard[];
  showLamps?: boolean;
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
  lamps = [],
  hazards = [],
  showLamps = true,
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
      // Clicking a lamp or hazard marker must not drop a start/destination pin underneath it.
      const hit = ['lamps', 'hazards'].filter(id => m.getLayer(id));
      if (hit.length && m.queryRenderedFeatures(e.point, { layers: hit }).length) return;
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
          element: pin(k === 's' ? '#080808' : '#FFD21F'),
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
            '#000000',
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
            8,
            4,
          ],
          'line-color': [
            'case',
            ['get', 'selected'],
            '#141414',
            '#5B5B5B',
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

  // Lighting along the selected route: each stretch is coloured by its recorded lighting class.
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const draw = () => {
      const sel = routes.find(r => r.id === selectedRouteId);
      const fc = {
        type: 'FeatureCollection' as const,
        features: (sel?.assessment?.segments ?? []).map(s => ({
          type: 'Feature' as const,
          properties: { lighting: s.lighting },
          geometry: { type: 'LineString' as const, coordinates: s.coordinates },
        })),
      };
      const src = m.getSource('route-light') as maplibregl.GeoJSONSource | undefined;
      if (src) { src.setData(fc); return; }
      m.addSource('route-light', { type: 'geojson', data: fc });
      m.addLayer({
        id: 'route-light', type: 'line', source: 'route-light',
        layout: { 'line-cap': 'butt', 'line-join': 'round' },
        paint: {
          'line-width': 4.5,
          'line-color': ['match', ['get', 'lighting'], 'lit', '#FFD21F', 'limited', '#FF9A3D', 'unlit', '#E5484D', 'failure', '#E5484D', '#9CA3AF'],
        },
      });
    };
    // Adding a source briefly flips isStyleLoaded() to false, and 'load' only ever fires once, so retry on 'idle'.
    const run = () => { try { draw(); } catch { m.once('idle', run); } };
    run();
  }, [routes, selectedRouteId]);

  // Street lights and reported hazards for the area around the routes.
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const draw = () => {
      const lampFc = { type: 'FeatureCollection' as const, features: lamps.map(l => ({ type: 'Feature' as const, properties: { state: l.state }, geometry: { type: 'Point' as const, coordinates: [l.lng, l.lat] } })) };
      const hazFc = { type: 'FeatureCollection' as const, features: hazards.map(h => ({ type: 'Feature' as const, properties: { label: h.label }, geometry: { type: 'Point' as const, coordinates: [h.lng, h.lat] } })) };
      const lampSrc = m.getSource('lamps') as maplibregl.GeoJSONSource | undefined;
      if (lampSrc) {
        lampSrc.setData(lampFc); (m.getSource('hazards') as maplibregl.GeoJSONSource).setData(hazFc);
      } else {
        m.addSource('lamps', { type: 'geojson', data: lampFc });
        m.addSource('hazards', { type: 'geojson', data: hazFc });
        const stateColor: maplibregl.ExpressionSpecification = ['match', ['get', 'state'], 'working', '#FFD21F', 'dim', '#FF9A3D', '#E5484D'];
        m.addLayer({ id: 'lamps-halo', type: 'circle', source: 'lamps', minzoom: 13.5, filter: ['!=', ['get', 'state'], 'out'],
          paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 14, 7, 18, 26], 'circle-color': stateColor, 'circle-opacity': 0.22, 'circle-blur': 0.8 } });
        m.addLayer({ id: 'lamps', type: 'circle', source: 'lamps', minzoom: 13.5,
          paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 14, 2.5, 18, 6], 'circle-color': stateColor, 'circle-stroke-color': '#080808', 'circle-stroke-width': 1.2 } });
        m.addLayer({ id: 'hazards', type: 'circle', source: 'hazards',
          paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 12, 5, 18, 10], 'circle-color': '#E5484D', 'circle-stroke-color': '#FFFFFF', 'circle-stroke-width': 2 } });
      }
      const vis = showLamps ? 'visible' : 'none';
      ['lamps-halo', 'lamps', 'hazards'].forEach(id => m.getLayer(id) && m.setLayoutProperty(id, 'visibility', vis));
    };
    // Adding a source briefly flips isStyleLoaded() to false, and 'load' only ever fires once, so retry on 'idle'.
    const run = () => { try { draw(); } catch { m.once('idle', run); } };
    run();
  }, [lamps, hazards, showLamps]);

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
