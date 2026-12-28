import { toMinutes } from '@/lib/planner/time';
import { travelMinutes } from '@/lib/planner/travel';
import type {
  DayWindow,
  PlanContext,
  PlanPlace,
  Point,
  ScheduledDay,
  ScheduledStop,
  WaitReason,
  Warning,
} from '@/lib/planner/types';

export const PACE_LIMIT = { thong: 4, vua: 6, kin: 8 } as const;

/** Khung ăn trưa và ăn tối (mục 10 của design doc). */
const MEALS = [
  { reason: 'lunch', from: toMinutes('11:30'), to: toMinutes('13:00') },
  { reason: 'dinner', from: toMinutes('18:00'), to: toMinutes('19:00') },
] as const;

/** Chờ ngắn hơn mức này thì không cần giải thích. */
const NOTABLE_WAIT = 30;

export const HARD_WARNINGS: Warning[] = ['closed', 'late', 'no-boat'];

function visitStart(place: PlanPlace, arrive: number, shouldWaitForGolden: boolean) {
  const best = place.bestHours && {
    from: toMinutes(place.bestHours.from),
    to: toMinutes(place.bestHours.to),
  };
  let start = best && shouldWaitForGolden ? Math.max(arrive, best.from) : arrive;
  const duration = place.durationMinutes;
  const reasons: WaitReason[] = start > arrive ? ['golden'] : [];

  for (const meal of MEALS) {
    const isGoldenAtMeal = best && best.from < meal.to && best.to > meal.from;
    if (!isGoldenAtMeal && start < meal.to && start + duration > meal.from) {
      start = meal.to;
      reasons.push(meal.reason);
    }
  }
  // Chờ đến khi mở cửa; không có khung nào đủ chỗ thì giữ nguyên và cảnh báo.
  const range = place.openHours
    .map((r) => ({ from: toMinutes(r.from), to: toMinutes(r.to) }))
    .find((r) => Math.max(start, r.from) + duration <= r.to);
  if (range && range.from > start) {
    start = range.from;
    reasons.push('open');
  }

  const warnings: Warning[] = [];
  if (!range) warnings.push('closed');
  if (best && (start < best.from || start > best.to)) warnings.push('off-golden');
  const wait = start - arrive >= NOTABLE_WAIT ? reasons : undefined;
  return { start, wait, warnings };
}

function simulate(
  day: DayWindow,
  places: PlanPlace[],
  context: PlanContext,
  shouldWaitForGolden: boolean,
): ScheduledDay {
  const { boats } = context;
  let time = day.start;
  let position: Point = day.from;
  let island: 'lon' | 'be' = 'lon';
  let travel = 0;
  const dayWarnings = new Set<Warning>();

  function move(to: Point) {
    const minutes = travelMinutes(position, to, context.roads);
    travel += minutes;
    time += minutes;
    position = to;
  }

  /** Đi tàu giữa hai đảo; trả về giờ tàu, hoặc undefined nếu không còn chuyến. */
  function cross(target: 'lon' | 'be'): number | undefined {
    move(target === 'be' ? boats.port : boats.dock);
    const departure = (target === 'be' ? boats.toBe : boats.fromBe).find((t) => t >= time);
    time = (departure ?? time) + boats.duration;
    position = target === 'be' ? boats.dock : boats.port;
    island = target;
    return departure;
  }

  const stops: ScheduledStop[] = places.map((place) => {
    let boat: number | undefined;
    let hasNoBoat = false;
    if (place.island !== island) {
      boat = cross(place.island);
      hasNoBoat = boat === undefined;
    }
    move(place);
    const { start, wait, warnings } = visitStart(place, time, shouldWaitForGolden);
    time = start + place.durationMinutes;
    if (hasNoBoat) warnings.push('no-boat');
    if (time > day.end) warnings.push('late');
    return { id: place.id, start, end: time, boat, wait, warnings };
  });

  let returnBoat: number | undefined;
  if (stops.length > 0) {
    if ((island as 'lon' | 'be') === 'be') {
      returnBoat = cross('lon');
      if (returnBoat === undefined) dayWarnings.add('no-boat');
    }
    move(day.to);
    if (time > day.end) dayWarnings.add('late');
  }
  if (stops.length > PACE_LIMIT[context.pace]) dayWarnings.add('over-pace');

  return { stops, travel, warnings: [...dayWarnings], returnBoat };
}

export function allWarnings(day: ScheduledDay): Warning[] {
  return [...day.warnings, ...day.stops.flatMap((stop) => stop.warnings)];
}

const hardCount = (day: ScheduledDay) =>
  allWarnings(day).filter((w) => HARD_WARNINGS.includes(w)).length;

/** Tính giờ cho một ngày theo đúng thứ tự đã cho. Không tự xếp lại. */
export function scheduleDay(
  day: DayWindow,
  places: PlanPlace[],
  context: PlanContext,
): ScheduledDay {
  const waiting = simulate(day, places, context, true);
  if (hardCount(waiting) === 0) return waiting;
  // Chờ giờ đẹp làm vỡ lịch thì thử không chờ.
  const direct = simulate(day, places, context, false);
  return hardCount(direct) < hardCount(waiting) ? direct : waiting;
}
