import { toMinutes } from '@/lib/planner/time';
import type { IslandBoats, Pace, PlanContext, Point, RoadDistances } from '@/lib/planner/types';

export const DAY_START = toMinutes('05:00');
export const DAY_END = toMinutes('19:00');
/** Ngày có điểm buổi tối được về muộn hơn. */
const EVENING_END = toMinutes('21:00');
export const AFTER_ARRIVAL = 30;
const BEFORE_DEPARTURE = 45;

type Input = {
  dayCount: number;
  pace: Pace;
  stay: Point;
  port: Point;
  /** Giờ tàu cập đảo ở ngày đầu. */
  arrival: number;
  /** Giờ tàu rời đảo ở ngày cuối. */
  departure: number;
  boats: IslandBoats;
  roads?: RoadDistances;
  /** Giờ khách muốn rời chỗ ở, theo từng ngày. */
  leaves?: (number | undefined)[];
  /** Có khi khách ghé chỗ ở trước lúc đi tham quan ngày đầu: số phút đi từ cảng về. */
  dropOff?: number;
};

export function buildContext(input: Input): PlanContext {
  const days = Array.from({ length: input.dayCount }, (_, index) => {
    const isFirstDay = index === 0;
    const isLastDay = index === input.dayCount - 1;
    const ready = isFirstDay ? input.arrival + AFTER_ARRIVAL + (input.dropOff ?? 0) : 0;
    return {
      start: Math.max(DAY_START, ready, input.leaves?.[index] ?? 0),
      end: isLastDay ? Math.min(DAY_END, input.departure - BEFORE_DEPARTURE) : DAY_END,
      eveningEnd: isLastDay ? undefined : EVENING_END,
      from: isFirstDay && input.dropOff === undefined ? input.port : input.stay,
      to: isLastDay ? input.port : input.stay,
      isLeaveSet: input.leaves?.[index] !== undefined,
    };
  });
  return { days, pace: input.pace, boats: input.boats, roads: input.roads };
}
