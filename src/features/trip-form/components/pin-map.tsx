'use client';

import 'maplibre-gl/dist/maplibre-gl.css';

import { setWorkerUrl } from 'maplibre-gl';
import { useRef, useState } from 'react';
import Map, { Marker, NavigationControl, type MapRef } from 'react-map-gl/maplibre';

import type { LatLng } from '@/lib/geo/parse-location';

// File do scripts/copy-map-worker.mjs chép ra.
setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');

// MapLibre cần chuỗi màu: giữ trùng --color-accent trong globals.css.
const ACCENT = '#c2410c';

type Props = { mapStyle: string; value?: LatLng; onPick: (point: LatLng) => void };

export function PinMap({ mapStyle, value, onPick }: Props) {
  const map = useRef<MapRef>(null);
  const [hasFailed, setHasFailed] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-muted">Chạm lên bản đồ để đặt pin.</p>
      <div className="h-64 overflow-hidden rounded-xl border border-line">
        <Map
          ref={map}
          initialViewState={{
            latitude: value?.lat ?? 15.38,
            longitude: value?.lng ?? 109.115,
            zoom: value ? 15 : 12.5,
          }}
          mapStyle={mapStyle}
          cursor="crosshair"
          onClick={({ lngLat }) => onPick({ lat: lngLat.lat, lng: lngLat.lng })}
          onError={() => setHasFailed(true)}
          onLoad={() => setHasFailed(false)}
        >
          <NavigationControl showCompass={false} position="top-left" />
          {value && <Marker latitude={value.lat} longitude={value.lng} color={ACCENT} />}
        </Map>
      </div>
      {hasFailed && (
        <p role="status" className="text-sm text-warning">
          Bản đồ nền tải lỗi. Bạn có thể dán toạ độ hoặc link Google Maps.
        </p>
      )}
      <button
        type="button"
        onClick={() => {
          const center = map.current?.getCenter();
          if (center) onPick({ lat: center.lat, lng: center.lng });
        }}
        className="min-h-11 rounded-lg border border-link px-3 text-sm"
      >
        Đặt ở giữa bản đồ
      </button>
    </div>
  );
}
