'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toMinutes, toTime } from '@/lib/planner/time';
import type { ScheduledStop, WaitReason, Warning } from '@/lib/planner/types';
import type { CustomPlace } from '@/lib/trip/custom';

export const warningLabels: Record<Warning, string> = {
  closed: 'Ngoài giờ mở cửa',
  late: 'Quá giờ: muộn hơn khung tham quan hoặc giờ tàu về',
  'no-boat': 'Không còn chuyến tàu phù hợp',
  'off-golden': 'Lệch giờ đẹp',
  'over-pace': 'Nhiều địa điểm hơn nhịp đi đã chọn',
};

const waitLabels: Record<WaitReason, string> = {
  free: 'thời gian tự do',
  golden: 'đợi giờ đẹp',
  lunch: 'nghỉ ăn trưa',
  dinner: 'nghỉ ăn tối',
  open: 'đợi mở cửa',
};

/** Địa điểm khách tự thêm; `index` là vị trí trong danh sách của cả chuyến. */
export type CustomItem = CustomPlace & { index: number; conflict?: string };

type Props = {
  stops: (ScheduledStop & { name: string; island: 'lon' | 'be' })[];
  custom: CustomItem[];
  onEditCustom: (index: number) => void;
  onRemoveCustom: (index: number) => void;
  dayLabels: string[];
  day: number;
  isEditing: boolean;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onMove: (id: string, delta: -1 | 1) => void;
  onMoveDay: (id: string, day: number) => void;
  onRemove: (id: string) => void;
};

const tool = 'min-h-11 min-w-11 rounded-lg border border-line bg-card disabled:opacity-40';

export function StopList({ stops, custom, dayLabels, day, isEditing, selectedId, ...on }: Props) {
  // Xen mục tự thêm vào giữa các điểm theo giờ; số thứ tự chỉ tính điểm đề xuất.
  const rows = [
    ...stops.map((stop, index) => ({ at: stop.start, stop, index })),
    ...custom.map((item) => ({ at: toMinutes(item.start), item })),
  ].sort((a, b) => a.at - b.at);

  return (
    <ol className="flex flex-col gap-2">
      {rows.map((row) => {
        if ('item' in row) {
          const { item } = row;
          return (
            <li key={`mine-${item.index}`} className="flex flex-col gap-1">
              <div className="flex min-h-11 items-center gap-3 rounded-xl border border-dashed border-link bg-card p-3">
                <span
                  aria-hidden
                  className="flex size-7 shrink-0 items-center justify-center rounded-md bg-selected text-sm font-bold text-selected-ink"
                >
                  ★
                </span>
                <span className="min-w-0 break-words">
                  <span className="block font-semibold">{item.name}</span>
                  <span className="text-xs text-muted">
                    {item.start}–{item.end} · Bạn tự thêm
                  </span>
                  {item.note && <span className="block text-xs text-muted">{item.note}</span>}
                  {item.conflict && (
                    <span className="block text-xs font-semibold text-warning">
                      Trùng giờ với {item.conflict}
                    </span>
                  )}
                </span>
              </div>
              {isEditing && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    aria-label={`Sửa ${item.name}`}
                    onClick={() => on.onEditCustom(item.index)}
                    className={`${tool} px-3`}
                  >
                    Sửa
                  </button>
                  <button
                    type="button"
                    aria-label={`Xoá ${item.name}`}
                    onClick={() => on.onRemoveCustom(item.index)}
                    className={`${tool} text-danger`}
                  >
                    ✕
                  </button>
                </div>
              )}
            </li>
          );
        }
        const { stop, index } = row;
        return (
          <li key={stop.id} className="flex flex-col gap-1">
            {stop.boat !== undefined && (
              <p className="pl-3 text-xs font-semibold text-link">
                {`Tàu ${stop.island === 'be' ? 'Đảo Lớn → Đảo Bé' : 'Đảo Bé → Đảo Lớn'} lúc ${toTime(stop.boat)}`}
              </p>
            )}
            {stop.wait && (
              <p className="pl-3 text-xs text-muted">
                {`Có chờ: ${stop.wait.map((reason) => waitLabels[reason]).join(', ')}`}
              </p>
            )}
            <button
              type="button"
              aria-pressed={selectedId === stop.id}
              onClick={() => on.onSelect(stop.id)}
              className="flex min-h-11 w-full items-center gap-3 rounded-xl border border-line bg-card p-3 text-left aria-pressed:border-link aria-pressed:bg-selected"
            >
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-link text-sm font-bold text-on-strong">
                {index + 1}
              </span>
              <span>
                <span className="block font-semibold">{stop.name}</span>
                <span className="text-xs text-muted">
                  {toTime(stop.start)}–{toTime(stop.end)}
                </span>
                {stop.warnings.map((warning) => (
                  <span key={warning} className="block text-xs font-semibold text-warning">
                    {warningLabels[warning]}
                  </span>
                ))}
              </span>
            </button>
            {isEditing && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  aria-label={`Đưa ${stop.name} lên`}
                  disabled={index === 0}
                  onClick={() => on.onMove(stop.id, -1)}
                  className={tool}
                >
                  ↑
                </button>
                <button
                  type="button"
                  aria-label={`Đưa ${stop.name} xuống`}
                  disabled={index === stops.length - 1}
                  onClick={() => on.onMove(stop.id, 1)}
                  className={tool}
                >
                  ↓
                </button>
                {dayLabels.length > 1 && (
                  <Select
                    value={String(day)}
                    onValueChange={(value) => on.onMoveDay(stop.id, Number(value))}
                  >
                    <SelectTrigger
                      aria-label={`Chuyển ${stop.name} sang ngày`}
                      className="min-h-11 w-auto rounded-lg text-sm"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {dayLabels.map((label, i) => (
                        <SelectItem key={label} value={String(i)}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
                <button
                  type="button"
                  aria-label={`Bỏ ${stop.name}`}
                  onClick={() => on.onRemove(stop.id)}
                  className={`${tool} text-danger`}
                >
                  ✕
                </button>
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
