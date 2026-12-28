/** Ngày dạng YYYY-MM-DD. Tính toán bằng UTC để không lệch theo múi giờ của máy. */
const toUtc = (iso: string) => new Date(`${iso}T00:00:00Z`);

export function isIsoDate(value: string): boolean {
  const date = toUtc(value);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function todayInVietnam(now: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(now);
}

export function addDays(iso: string, days: number): string {
  const date = toUtc(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function dayCount(from: string, to: string): number {
  return Math.round((toUtc(to).getTime() - toUtc(from).getTime()) / 86_400_000) + 1;
}

export function formatDay(iso: string): string {
  const [, month, day] = iso.split('-');
  const weekday = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][toUtc(iso).getUTCDay()];
  return `${weekday} ${day}/${month}`;
}

/** Đổi qua lại với ô lịch: Date ở đây chỉ mang ngày theo lịch của máy, không đổi múi giờ. */
export function toCalendarDate(iso: string): Date {
  const [year = 0, month = 1, day = 1] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function fromCalendarDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
