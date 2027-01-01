/** Điểm xuất phát (nơi khách ở) và giờ rời khỏi đó từng ngày, theo định dạng trong link. */
import type { LatLng } from '@/lib/geo/parse-location';
import { toMinutes } from '@/lib/planner/time';

export const MAX_START_NAME = 60;
/** Giờ xuất phát nằm trong khung tham quan (mục 10 của design doc). */
export const EARLIEST_LEAVE = '05:00';
export const LATEST_LEAVE = '18:00';

export type StartProblem = 'outside' | 'dao-be';

/** Chỉ xếp lịch được khi khách ở trên Đảo Lớn. */
export function checkStart({ lat, lng }: LatLng): StartProblem | null {
  if (lat < 15.35 || lat > 15.45 || lng < 109.05 || lng > 109.16) return 'outside';
  return lat > 15.41 && lng < 109.1 ? 'dao-be' : null;
}

export const startProblemLabels: Record<StartProblem, string> = {
  outside: 'Vị trí này không ở Lý Sơn.',
  'dao-be': 'Chưa xếp được lịch khi bạn ở Đảo Bé. Hãy chọn một điểm trên Đảo Lớn.',
};

export const encodePoint = ({ lat, lng }: LatLng) => `${lat},${lng}`;

export function decodePoint(value: string): LatLng | null {
  const match = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/.exec(value);
  if (!match) return null;
  const point = { lat: Number(match[1]), lng: Number(match[2]) };
  return checkStart(point) === 'outside' ? null : point;
}

export function isLeaveTime(value: string): boolean {
  return (
    /^([01]\d|2[0-3]):[0-5]\d$/.test(value) && value >= EARLIEST_LEAVE && value <= LATEST_LEAVE
  );
}

/** `leave=07:30,,09:00`: mỗi ngày một mục, để trống là không chọn. */
export function encodeLeave(times: string[]): string | undefined {
  return times.some(Boolean) ? times.join(',') : undefined;
}

export function decodeLeave(value: string | undefined): (number | undefined)[] {
  return (value ?? '').split(',').map((time) => (time ? toMinutes(time) : undefined));
}
