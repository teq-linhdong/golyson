import { z } from 'zod';

import { dayCount, isIsoDate } from '@/lib/date/date';
import { themeSchema } from '@/lib/data/schema';
import { MAX_START_NAME, decodePoint, isLeaveTime } from '@/lib/trip/start';

export const MAX_DAYS = 7;

export const themeLabels = {
  'thien-nhien': 'Thiên nhiên, check-in',
  'van-hoa': 'Văn hoá, lịch sử',
  bien: 'Biển, lặn ngắm',
  'am-thuc': 'Ẩm thực',
} as const;

export const paceLabels = { thong: 'Thong thả', vua: 'Vừa', kin: 'Kín lịch' } as const;

const date = z.string().refine(isIsoDate);

const schema = z
  .object({
    v: z.enum(['1', '2', '3']),
    from: date,
    to: date,
    themes: z
      .string()
      .default('')
      .transform((value) => value.split(',').filter(Boolean))
      .pipe(z.array(themeSchema)),
    pace: z.enum(['thong', 'vua', 'kin']).default('vua'),
    out: z.string().optional(),
    back: z.string().optional(),
    stay: z.string().optional(),
    at: z
      .string()
      .refine((value) => decodePoint(value) !== null)
      .optional(),
    atn: z.string().max(MAX_START_NAME).optional(),
    leave: z
      .string()
      .refine((value) => value.split(',').every((time) => !time || isLeaveTime(time)))
      .optional(),
    plan: z.string().max(2000).optional(),
    mine: z.string().max(4000).optional(),
  })
  .refine((trip) => trip.from <= trip.to && dayCount(trip.from, trip.to) <= MAX_DAYS);

export type Trip = z.infer<typeof schema>;

export function parseTrip(params: unknown): Trip | null {
  const result = schema.safeParse(params);
  return result.success ? result.data : null;
}

/** Định dạng link ở mục 6 của docs/design.md. */
export function tripQuery(trip: Omit<Trip, 'v'>): string {
  // v=3 có điểm xuất phát (`at`), v=2 có `mine`; không có cả hai thì giữ v=1.
  const v = trip.at ? '3' : trip.mine ? '2' : '1';
  const query = new URLSearchParams({ v, from: trip.from, to: trip.to, pace: trip.pace });
  if (trip.themes.length) query.set('themes', trip.themes.join(','));
  for (const key of ['out', 'back', 'stay', 'at', 'atn', 'leave'] as const) {
    const value = trip[key];
    if (value) query.set(key, value);
  }
  // Lịch rỗng vẫn là "đã xếp", nên giữ cả chuỗi rỗng.
  if (trip.plan !== undefined) query.set('plan', trip.plan);
  if (trip.mine) query.set('mine', trip.mine);
  return query.toString();
}
