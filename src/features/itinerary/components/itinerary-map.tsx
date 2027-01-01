'use client';

import 'maplibre-gl/dist/maplibre-gl.css';

import { LngLatBounds, setWorkerUrl } from 'maplibre-gl';
import { useCallback, useEffect, useRef, useState } from 'react';
import Map, { Layer, Marker, NavigationControl, Source, type MapRef } from 'react-map-gl/maplibre';

import { routeLines, type PathPoint } from '@/features/itinerary/route-line';
import type { Routes } from '@/lib/data/schema';

// File do scripts/copy-map-worker.mjs chép ra.
setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');

export type MapStop = { id: string; name: string; lat: number; lng: number; image: string };

export type MapPoint = { lat: number; lng: number };

// MapLibre cần chuỗi màu: giữ trùng --color-accent trong globals.css.
const ACCENT = '#c2410c';

type Props = {
  stops: MapStop[];
  /** Nơi khách ở, khi khách tự chọn. */
  start?: MapPoint & { name: string };
  /** Địa điểm khách tự thêm có vị trí. */
  custom: (MapPoint & { key: string; name: string })[];
  /** Đang chờ khách đặt pin; `picked` là vị trí đang chọn. */
  isPicking: boolean;
  picked?: MapPoint;
  onPick: (point: MapPoint) => void;
  /** Các điểm theo thứ tự đi, để nối đường. */
  path: PathPoint[];
  routes: Routes;
  mapStyle: string;
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export function ItineraryMap(props: Props) {
  const { stops, custom, path, routes, isPicking, picked, onPick, mapStyle, selectedId, onSelect } =
    props;
  const { start } = props;
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const map = useRef<MapRef>(null);

  const isPanelOpen = selectedId !== null;
  const lines = routeLines(path, routes);

  // Đưa mọi điểm của ngày đang xem vào khung, chừa chỗ cho dòng ghi nguồn và khung chi tiết.
  const fit = useCallback(() => {
    const [first, ...rest] = [...stops, ...custom, ...(start ? [start] : [])];
    if (!first) return;
    const bounds = new LngLatBounds([first.lng, first.lat], [first.lng, first.lat]);
    for (const stop of rest) bounds.extend([stop.lng, stop.lat]);
    // Đường bộ có thể vòng ra ngoài khung bao của các pin.
    for (const line of routeLines(path, routes).road) {
      for (const point of line) bounds.extend(point);
    }
    // Màn hình rộng: khung chi tiết nằm đè bên phải bản đồ (w-80).
    const right = isPanelOpen && window.matchMedia('(min-width: 48rem)').matches ? 390 : 56;
    map.current?.fitBounds(bounds, {
      padding: { top: 56, left: 56, right, bottom: 96 },
      maxZoom: 14,
      duration: 0,
    });
  }, [stops, custom, start, path, routes, isPanelOpen]);

  useEffect(fit, [fit]);

  return (
    <div className="relative h-full w-full" data-map-state={state}>
      <Map
        ref={map}
        initialViewState={{ latitude: 15.385, longitude: 109.115, zoom: 12.5 }}
        mapStyle={mapStyle}
        cursor={isPicking ? 'crosshair' : undefined}
        onClick={(event) => isPicking && onPick({ lat: event.lngLat.lat, lng: event.lngLat.lng })}
        // Lỗi lẻ (một ô bản đồ) sau khi đã tải xong thì không báo.
        onError={() => setState((current) => (current === 'ready' ? current : 'failed'))}
        onLoad={() => {
          setState('ready');
          fit();
        }}
      >
        <NavigationControl showCompass={false} position="top-left" />
        {(['road', 'straight'] as const).map(
          (kind) =>
            lines[kind].length > 0 && (
              <Source
                key={kind}
                id={kind}
                type="geojson"
                data={{
                  type: 'Feature',
                  properties: {},
                  geometry: { type: 'MultiLineString', coordinates: lines[kind] },
                }}
              >
                <Layer
                  id={kind}
                  type="line"
                  layout={{ 'line-join': 'round' }}
                  paint={{
                    'line-color': ACCENT,
                    'line-width': kind === 'road' ? 3.5 : 2.5,
                    ...(kind === 'straight' && { 'line-dasharray': [2, 2] }),
                  }}
                />
              </Source>
            ),
        )}
        {stops.map((stop, index) => (
          <Marker key={stop.id} latitude={stop.lat} longitude={stop.lng}>
            <button
              type="button"
              aria-label={`${index + 1}. ${stop.name}`}
              aria-pressed={selectedId === stop.id}
              onClick={() => onSelect(stop.id)}
              className="relative block size-12 rounded-full border-4 border-card bg-link bg-cover bg-center shadow-md aria-pressed:border-accent"
              style={{ backgroundImage: `url(${stop.image})` }}
            >
              <span className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full bg-accent text-sm font-bold text-on-strong">
                {index + 1}
              </span>
            </button>
          </Marker>
        ))}
        {start && (
          <Marker latitude={start.lat} longitude={start.lng}>
            <span
              role="img"
              aria-label={`Điểm xuất phát: ${start.name}`}
              title={start.name}
              className="flex size-9 items-center justify-center rounded-full border-2 border-card bg-primary text-lg text-primary-ink shadow-md"
            >
              ⌂
            </span>
          </Marker>
        )}
        {custom.map((item) => (
          <Marker key={item.key} latitude={item.lat} longitude={item.lng}>
            <span
              role="img"
              aria-label={`Nơi của bạn: ${item.name}`}
              title={item.name}
              className="flex size-9 items-center justify-center rounded-lg border-2 border-card bg-selected text-lg text-selected-ink shadow-md"
            >
              ★
            </span>
          </Marker>
        ))}
        {isPicking && picked && (
          <Marker latitude={picked.lat} longitude={picked.lng} color={ACCENT} />
        )}
      </Map>
      {isPicking && state !== 'failed' && (
        <>
          <span
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-3xl text-accent"
          >
            +
          </span>
          <div className="absolute inset-x-14 top-2 flex flex-col items-center gap-1 rounded-lg bg-card p-2 text-center text-sm shadow-md">
            <p>Chạm lên bản đồ để đặt pin.</p>
            <button
              type="button"
              onClick={() => {
                const center = map.current?.getCenter();
                if (center) onPick({ lat: center.lat, lng: center.lng });
              }}
              className="min-h-11 rounded-lg border border-link px-3"
            >
              Đặt ở giữa bản đồ
            </button>
          </div>
        </>
      )}
      {state === 'failed' && (
        <p role="status" className="absolute inset-x-2 top-2 rounded-lg bg-card p-2 text-warning">
          Không tải được bản đồ nền. Danh sách địa điểm vẫn dùng được.
        </p>
      )}
    </div>
  );
}
