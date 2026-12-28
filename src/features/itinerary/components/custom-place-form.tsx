'use client';

import { useState } from 'react';

import { searchPlaces, type SearchResult } from '@/features/itinerary/search-places';
import { findConflict, freeSlots, type BusySlot } from '@/lib/planner/custom';
import { toMinutes, toTime } from '@/lib/planner/time';
import { MAX_NAME, MAX_NOTE, type CustomPlace } from '@/lib/trip/custom';

export type CustomDraft = Omit<CustomPlace, 'day'>;

type Props = {
  title: string;
  draft: CustomDraft;
  /** Giờ đã có lịch trong ngày, không tính mục đang sửa. */
  busy: BusySlot[];
  geocoderUrl: string;
  isPicking: boolean;
  onChange: (draft: CustomDraft) => void;
  onPick: (isPicking: boolean) => void;
  onSave: () => void;
  onCancel: () => void;
};

type Search = { state: 'idle' | 'loading' | 'failed' } | { state: 'done'; results: SearchResult[] };

const field = 'min-h-11 w-full rounded-lg border border-line bg-card px-3';
const secondary = 'min-h-11 rounded-lg border border-link bg-card px-4';

export function CustomPlaceForm({ draft, busy, isPicking, onChange, ...props }: Props) {
  const [search, setSearch] = useState<Search>({ state: 'idle' });
  const [error, setError] = useState('');
  const free = freeSlots(busy, { start: toMinutes('05:00'), end: toMinutes('23:00') });

  async function find() {
    const query = draft.name.trim();
    if (!query) return;
    setSearch({ state: 'loading' });
    try {
      setSearch({ state: 'done', results: await searchPlaces(props.geocoderUrl, query) });
    } catch {
      setSearch({ state: 'failed' });
    }
  }

  function save() {
    if (!draft.name.trim()) return setError('Hãy nhập tên địa điểm.');
    if (!draft.start || !draft.end) return setError('Hãy chọn giờ bắt đầu và kết thúc.');
    if (draft.start >= draft.end) return setError('Giờ kết thúc phải sau giờ bắt đầu.');
    const conflict = findConflict(
      { start: toMinutes(draft.start), end: toMinutes(draft.end) },
      busy,
    );
    if (conflict) {
      const range = `${toTime(conflict.start)}–${toTime(conflict.end)}`;
      return setError(`Trùng giờ với ${conflict.label} (${range}).`);
    }
    props.onSave();
  }

  function update(next: Partial<CustomDraft>) {
    setError('');
    onChange({ ...draft, ...next });
  }

  return (
    <form
      aria-label={props.title}
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
      className="flex flex-col gap-3 rounded-xl border border-link bg-card p-3"
    >
      <h2 className="font-bold">{props.title}</h2>
      <div className="flex items-end gap-2">
        <label className="flex-1 text-sm">
          Tên địa điểm
          <input
            autoFocus
            value={draft.name}
            maxLength={MAX_NAME}
            onChange={(event) => update({ name: event.target.value })}
            onKeyDown={(event) => {
              // Enter ở ô tên là tìm, không phải lưu.
              if (event.key !== 'Enter') return;
              event.preventDefault();
              void find();
            }}
            className={field}
          />
        </label>
        <button type="button" onClick={() => void find()} className={secondary}>
          Tìm
        </button>
      </div>
      <div role="status" className="text-sm">
        {search.state === 'loading' && <p>Đang tìm…</p>}
        {search.state === 'failed' && (
          <p className="text-warning">Không tìm được lúc này. Hãy đặt pin trên bản đồ.</p>
        )}
        {search.state === 'done' && search.results.length === 0 && (
          <p>Không thấy nơi này. Hãy đặt pin trên bản đồ.</p>
        )}
      </div>
      {search.state === 'done' && search.results.length > 0 && (
        <ul aria-label="Kết quả tìm kiếm" className="flex flex-col gap-1">
          {search.results.map((result) => (
            <li key={`${result.lat},${result.lng},${result.name}`}>
              <button
                type="button"
                onClick={() => {
                  update({
                    name: result.name.slice(0, MAX_NAME),
                    point: { lat: result.lat, lng: result.lng },
                  });
                  setSearch({ state: 'idle' });
                }}
                className="min-h-11 w-full rounded-lg border border-line px-3 py-1 text-left"
              >
                <span className="block text-sm font-semibold">{result.name}</span>
                <span className="block text-xs text-muted">{result.area}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <button
          type="button"
          aria-pressed={isPicking}
          onClick={() => props.onPick(!isPicking)}
          className={`${secondary} aria-pressed:bg-selected`}
        >
          {isPicking ? 'Huỷ đặt pin' : 'Đặt pin trên bản đồ'}
        </button>
        {draft.point ? (
          <>
            <span>Đã có vị trí</span>
            <button
              type="button"
              onClick={() => update({ point: undefined })}
              className="min-h-11 text-link underline"
            >
              Bỏ vị trí
            </button>
          </>
        ) : (
          <span className="text-muted">Chưa có vị trí (không bắt buộc)</span>
        )}
      </div>
      <p className="text-xs text-muted">
        Giờ còn trống:{' '}
        {free.map((slot) => `${toTime(slot.start)}–${toTime(slot.end)}`).join(', ') || 'không còn'}
      </p>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <label>
          Từ
          <input
            type="time"
            value={draft.start}
            onChange={(event) => update({ start: event.target.value })}
            className={field}
          />
        </label>
        <label>
          Đến
          <input
            type="time"
            value={draft.end}
            onChange={(event) => update({ end: event.target.value })}
            className={field}
          />
        </label>
      </div>
      <label className="text-sm">
        Ghi chú
        <input
          value={draft.note}
          maxLength={MAX_NOTE}
          onChange={(event) => update({ note: event.target.value })}
          className={field}
        />
      </label>
      {error && (
        <p role="alert" className="text-sm font-semibold text-warning">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button
          type="submit"
          className="min-h-11 rounded-lg bg-primary px-4 font-bold text-primary-ink"
        >
          Lưu
        </button>
        <button type="button" onClick={props.onCancel} className={secondary}>
          Huỷ
        </button>
      </div>
      <p className="text-xs text-muted">
        Từ khoá tìm được gửi tới Photon, vị trí đã ghim được gửi tới OSRM để vẽ đường (dữ liệu ©
        OpenStreetMap). Tên và ghi chú nằm trong link chia sẻ.
      </p>
    </form>
  );
}
