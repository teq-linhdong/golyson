'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';

import { findLocation } from '@/lib/geo/find-location';
import type { LatLng } from '@/lib/geo/parse-location';
import { roundCoordinate, type SearchResult } from '@/lib/geo/search-places';
import type { TripStart } from '@/lib/trip/setup';
import { MAX_START_NAME, checkStart, startProblemLabels } from '@/lib/trip/start';

const PinMap = dynamic(
  () => import('@/features/trip-form/components/pin-map').then((m) => m.PinMap),
  { ssr: false, loading: () => <p className="text-sm">Đang tải bản đồ…</p> },
);

export const DEFAULT_START_NAME = 'Chỗ bạn ở';

type Props = {
  value: TripStart | null;
  geocoderUrl: string;
  mapStyle: string;
  /** Lỗi từ form, như chưa chọn vị trí. */
  error: string;
  onChange: (value: TripStart) => void;
};

type Search =
  | { state: 'idle' | 'loading' }
  | { state: 'failed'; message: string }
  | { state: 'done'; results: SearchResult[] };

const secondary = 'min-h-11 rounded-lg border border-link bg-card px-4 text-sm';

export function StartPicker({ value, geocoderUrl, mapStyle, error, onChange }: Props) {
  const [text, setText] = useState('');
  const [search, setSearch] = useState<Search>({ state: 'idle' });
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [problem, setProblem] = useState('');

  function choose(point: LatLng, name = DEFAULT_START_NAME) {
    const found = checkStart(point);
    setProblem(found ? startProblemLabels[found] : '');
    setSearch({ state: 'idle' });
    if (found) return;
    const { lat, lng } = point;
    onChange({ name: name.slice(0, MAX_START_NAME), lat, lng });
  }

  async function find() {
    if (!text.trim()) return;
    setProblem('');
    setSearch({ state: 'loading' });
    try {
      const found = await findLocation(geocoderUrl, text);
      if (found.kind === 'point') return choose(found.point);
      if (found.kind === 'results') return setSearch({ state: 'done', results: found.results });
      setSearch({
        state: 'failed',
        message: 'Link này không có toạ độ. Hãy dán toạ độ hoặc đặt pin trên bản đồ.',
      });
    } catch {
      setSearch({
        state: 'failed',
        message: 'Không tìm được lúc này. Hãy dán toạ độ hoặc đặt pin trên bản đồ.',
      });
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="start" className="text-sm font-semibold">
        Điểm xuất phát (nơi bạn lưu trú trên đảo)
      </label>
      <div className="flex gap-2">
        <input
          id="start"
          value={text}
          maxLength={500}
          placeholder="Tên, link Maps, toạ độ"
          aria-describedby="start-help"
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            // Enter ở ô này là tìm, không phải tạo lịch.
            if (event.key !== 'Enter') return;
            event.preventDefault();
            void find();
          }}
          className="min-h-11 min-w-0 flex-1 rounded-xl border border-line bg-card px-3"
        />
        <button type="button" onClick={() => void find()} className={secondary}>
          Tìm
        </button>
      </div>
      <div role="status" className="text-sm">
        {search.state === 'loading' && <p>Đang tìm…</p>}
        {search.state === 'failed' && <p className="text-warning">{search.message}</p>}
        {search.state === 'done' && search.results.length === 0 && (
          <p>Không thấy nơi này. Hãy dán link Google Maps hoặc đặt pin trên bản đồ.</p>
        )}
        {value && (
          <p className="font-semibold">
            Đã chọn: {value.name} ({value.lat}, {value.lng})
          </p>
        )}
      </div>
      {search.state === 'done' && search.results.length > 0 && (
        <ul aria-label="Kết quả tìm kiếm" className="flex flex-col gap-1">
          {search.results.map((result) => (
            <li key={`${result.lat},${result.lng},${result.name}`}>
              <button
                type="button"
                onClick={() => choose(result, result.name)}
                className="min-h-11 w-full rounded-lg border border-line px-3 py-1 text-left"
              >
                <span className="block text-sm font-semibold">{result.name}</span>
                <span className="block text-xs text-muted">{result.area}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {(problem || error) && (
        <p role="alert" className="text-sm font-semibold text-warning">
          {problem || error}
        </p>
      )}
      <button
        type="button"
        aria-expanded={isMapOpen}
        onClick={() => setIsMapOpen(!isMapOpen)}
        className={secondary}
      >
        {isMapOpen ? 'Đóng bản đồ' : 'Đặt pin trên bản đồ'}
      </button>
      {isMapOpen && (
        <PinMap
          mapStyle={mapStyle}
          value={value ?? undefined}
          onPick={({ lat, lng }) =>
            choose({ lat: roundCoordinate(lat), lng: roundCoordinate(lng) })
          }
        />
      )}
      <p id="start-help" className="text-xs text-muted">
        Từ khoá được gửi tới Photon, link rút gọn được mở qua máy chủ golyson. Vị trí nằm trong link
        chia sẻ.
      </p>
    </div>
  );
}
