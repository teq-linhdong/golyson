import { z } from 'zod';

export const MAX_CUSTOM = 10;
export const MAX_NAME = 60;
export const MAX_NOTE = 100;

export type CustomPlace = {
  day: number;
  start: string;
  end: string;
  name: string;
  note: string;
  point?: { lat: number; lng: number };
};

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const head = [
  z.number().int().min(0),
  time,
  time,
  z.string().trim().min(1).max(MAX_NAME),
  z.string().max(MAX_NOTE),
] as const;
const row = z.union([
  z.tuple([...head]),
  z.tuple([...head, z.number().min(-90).max(90), z.number().min(-180).max(180)]),
]);

/** `mine=` trong link: mảng JSON, mỗi mục là [ngày, từ, đến, tên, ghi chú, vĩ độ?, kinh độ?]. */
export function encodeCustom(items: CustomPlace[]): string {
  if (items.length === 0) return '';
  return JSON.stringify(
    items.map(({ day, start, end, name, note, point }) => [
      day,
      start,
      end,
      name,
      note,
      ...(point ? [point.lat, point.lng] : []),
    ]),
  );
}

/** Mục sai hoặc thừa thì bỏ và đếm lại để báo cho người xem. */
export function decodeCustom(
  value: string,
  dayCount: number,
): { items: CustomPlace[]; dropped: number } {
  if (!value) return { items: [], dropped: 0 };
  let rows: unknown;
  try {
    rows = JSON.parse(value);
  } catch {
    return { items: [], dropped: 1 };
  }
  if (!Array.isArray(rows)) return { items: [], dropped: 1 };

  const items: CustomPlace[] = [];
  let dropped = 0;
  for (const entry of rows) {
    const parsed = row.safeParse(entry);
    if (parsed.success && items.length < MAX_CUSTOM) {
      const [day, start, end, name, note, lat, lng] = parsed.data;
      if (day < dayCount && start < end) {
        const point = lat === undefined || lng === undefined ? undefined : { lat, lng };
        items.push({ day, start, end, name, note, ...(point && { point }) });
        continue;
      }
    }
    dropped += 1;
  }
  return { items, dropped };
}
