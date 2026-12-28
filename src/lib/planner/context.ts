import { toMinutes } from '@/lib/planner/time';
import type { IslandBoats, Pace, PlanContext, Point, RoadDistances } from '@/lib/planner/types';

export const DAY_START = toMinutes('05:00');
export const DAY_END = toMinutes('19:00');
const AFTER_ARRIVAL = 30;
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
};

export function buildContext(input: Input): PlanContext {
  const days = Array.from({ length: input.dayCount }, (_, index) => {
    const isFirstDay = index === 0;
    const isLastDay = index === input.dayCount - 1;
    return {
      start: isFirstDay ? Math.max(DAY_START, input.arrival + AFTER_ARRIVAL) : DAY_START,
      end: isLastDay ? Math.min(DAY_END, input.departure - BEFORE_DEPARTURE) : DAY_END,
      from: isFirstDay ? input.port : input.stay,
      to: isLastDay ? input.port : input.stay,
    };
  });
  return { days, pace: input.pace, boats: input.boats, roads: input.roads };
}
