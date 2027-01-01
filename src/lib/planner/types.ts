import type { Theme } from '@/lib/data/schema';

export type Pace = 'thong' | 'vua' | 'kin';

/** `id` dùng để tra đường bộ giữa hai điểm. */
export type Point = { id?: string; lat: number; lng: number };

/** Quãng đường bộ (km) theo khoá "idĐi>idĐến". */
export type RoadDistances = Record<string, number>;

export type PlanPlace = Point & {
  id: string;
  name: string;
  island: 'lon' | 'be';
  themes: Theme[];
  popularity: number;
  openHours: { from: string; to: string }[];
  bestHours?: { from: string; to: string }[];
  durationMinutes: number;
};

/** Mọi mốc giờ tính bằng phút từ 0 giờ, theo giờ Việt Nam. */
export type DayWindow = {
  start: number;
  end: number;
  from: Point;
  to: Point;
  /** Giờ muộn nhất cho điểm chỉ mở buổi tối; không có thì dùng `end`. */
  eveningEnd?: number;
  /** Khách tự chọn giờ rời chỗ ở: điểm đầu đi ngay, không dàn thêm giờ rảnh trước đó. */
  isLeaveSet?: boolean;
};

export type IslandBoats = {
  port: Point;
  dock: Point;
  duration: number;
  toBe: number[];
  fromBe: number[];
};

export type PlanContext = {
  days: DayWindow[];
  pace: Pace;
  boats: IslandBoats;
  roads?: RoadDistances;
};

export type Warning = 'closed' | 'late' | 'no-boat' | 'off-golden' | 'over-pace';

/** Vì sao phải chờ trước khi vào một điểm. */
export type WaitReason = 'free' | 'golden' | 'lunch' | 'dinner' | 'open';

export type ScheduledStop = {
  id: string;
  start: number;
  end: number;
  /** Giờ tàu phải bắt trước khi đến đây (sang hoặc rời Đảo Bé). */
  boat?: number;
  /** Chỉ có khi phải chờ từ 30 phút trở lên. */
  wait?: WaitReason[];
  warnings: Warning[];
};

export type ScheduledDay = {
  stops: ScheduledStop[];
  travel: number;
  warnings: Warning[];
  /** Giờ tàu về Đảo Lớn, khi điểm cuối ngày ở Đảo Bé. */
  returnBoat?: number;
};
