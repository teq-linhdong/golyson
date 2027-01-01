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

/** Giờ rảnh được dàn đến trước bữa tối, theo bước 5 phút; ngắn hơn 15 phút thì thôi. */
const LAST_RETURN = toMinutes('18:00');
const GAP_STEP = 5;
const MIN_GAP = 15;

type Run = { day: ScheduledDay; idle: number[]; finish: number };

/** Chờ ngắn hơn mức này thì không cần giải thích. */
const NOTABLE_WAIT = 30;

export const HARD_WARNINGS: Warning[] = ['closed', 'late', 'no-boat'];

type Range = { from: number; to: number };

const toRange = (range: { from: string; to: string }): Range => ({
  from: toMinutes(range.from),
  to: toMinutes(range.to),
});

/** Giờ vào sớm nhất từ lúc đến, tránh bữa ăn và đợi mở cửa. `golden` là khung giờ đẹp đang đợi. */
function entry(place: PlanPlace, arrive: number, golden?: Range) {
  let start = golden ? Math.max(arrive, golden.from) : arrive;
  const duration = place.durationMinutes;
  const reasons: WaitReason[] = start > arrive ? ['golden'] : [];
  const goldenHours = (place.bestHours ?? []).map(toRange);

  for (const meal of MEALS) {
    const isGoldenAtMeal = goldenHours.some((r) => r.from < meal.to && r.to > meal.from);
    if (!isGoldenAtMeal && start < meal.to && start + duration > meal.from) {
      start = meal.to;
      reasons.push(meal.reason);
    }
  }
  // Chờ đến khi mở cửa; không có khung nào đủ chỗ thì giữ nguyên và cảnh báo.
  const range = place.openHours
    .map(toRange)
    .find((r) => Math.max(start, r.from) + duration <= r.to);
  if (range && range.from > start) {
    start = range.from;
    reasons.push('open');
  }
  return { start, reasons, isOpen: range !== undefined };
}

function visitStart(place: PlanPlace, arrive: number, shouldWaitForGolden: boolean) {
  const goldenHours = (place.bestHours ?? []).map(toRange);
  const isGolden = (start: number) => goldenHours.some((r) => start >= r.from && start <= r.to);

  // Đợi khung giờ đẹp sớm nhất còn kịp; không kịp khung nào thì vào ngay khi được.
  const golden = shouldWaitForGolden
    ? goldenHours
        .map((range) => entry(place, arrive, range))
        .find((visit) => visit.isOpen && isGolden(visit.start))
    : undefined;
  const { start, reasons, isOpen } = golden ?? entry(place, arrive);

  const warnings: Warning[] = [];
  if (!isOpen) warnings.push('closed');
  if (goldenHours.length > 0 && !isGolden(start)) warnings.push('off-golden');
  return { start, reasons, warnings };
}

/** Chỉ mở từ giờ ăn tối trở đi, như chợ đêm. */
export const isEveningOnly = (place: PlanPlace) =>
  place.openHours.every((range) => toMinutes(range.from) >= MEALS[1].from);

function simulate(
  day: DayWindow,
  places: PlanPlace[],
  context: PlanContext,
  shouldWaitForGolden: boolean,
  delays: number[] = [],
): Run {
  const { boats } = context;
  let time = day.start;
  let position: Point = day.from;
  let island: 'lon' | 'be' = 'lon';
  let travel = 0;
  const dayWarnings = new Set<Warning>();
  const idle: number[] = [];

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

  // Có điểm buổi tối thì giờ về cuối ngày cũng được lùi theo.
  const dayEnd = (isEvening: boolean) => (isEvening ? (day.eveningEnd ?? day.end) : day.end);

  const stops: ScheduledStop[] = places.map((place, index) => {
    let boat: number | undefined;
    let hasNoBoat = false;
    if (place.island !== island) {
      boat = cross(place.island);
      hasNoBoat = boat === undefined;
    }
    move(place);
    const arrive = time;
    const delay = delays[index] ?? 0;
    const { start, reasons, warnings } = visitStart(place, arrive + delay, shouldWaitForGolden);
    idle.push(start - arrive);
    const allReasons: WaitReason[] = delay > 0 ? ['free', ...reasons] : reasons;
    const wait = start - arrive >= NOTABLE_WAIT ? allReasons : undefined;
    time = start + place.durationMinutes;
    if (hasNoBoat) warnings.push('no-boat');
    if (time > dayEnd(isEveningOnly(place))) warnings.push('late');
    return { id: place.id, start, end: time, boat, wait, warnings };
  });

  let returnBoat: number | undefined;
  if (stops.length > 0) {
    if ((island as 'lon' | 'be') === 'be') {
      returnBoat = cross('lon');
      if (returnBoat === undefined) dayWarnings.add('no-boat');
    }
    move(day.to);
    if (time > dayEnd(places.some(isEveningOnly))) dayWarnings.add('late');
  }
  if (stops.length > PACE_LIMIT[context.pace]) dayWarnings.add('over-pace');

  const scheduled = { stops, travel, warnings: [...dayWarnings], returnBoat };
  return { day: scheduled, idle, finish: time };
}

const countOf = (day: ScheduledDay, warning: Warning) =>
  allWarnings(day).filter((w) => w === warning).length;

const floorToStep = (minutes: number) => Math.floor(minutes / GAP_STEP) * GAP_STEP;

/**
 * Dàn thời gian rảnh ra cả ngày (mục 10): điểm không có giờ đẹp được giãn đều giữa các mốc cố
 * định (điểm có giờ đẹp, chuyến tàu, giờ nên về), thay vì đi liền nhau rồi chờ dồn một chỗ.
 * Không làm mốc cố định đổi giờ và không sinh thêm cảnh báo.
 */
function spread(
  day: DayWindow,
  places: PlanPlace[],
  context: PlanContext,
  shouldWaitForGolden: boolean,
  base: Run,
): ScheduledDay {
  const isFixed = (index: number) =>
    places[index]!.bestHours !== undefined || base.day.stops[index]!.boat !== undefined;
  const delays = places.map(() => 0);
  let first = 0;

  function share(end: number, slack: number) {
    // Khách đã chọn giờ xuất phát thì không chèn giờ rảnh trước điểm đầu.
    const from = first === 0 && day.isLeaveSet ? 1 : first;
    const gap = floorToStep(slack / (end - from + 1));
    if (gap >= MIN_GAP) delays.fill(gap, from, end);
  }

  places.forEach((_, index) => {
    if (!isFixed(index)) return;
    share(index, base.idle[index]!);
    first = index + 1;
  });
  share(places.length, Math.min(day.end, LAST_RETURN) - base.finish);
  if (delays.every((delay) => delay === 0)) return base.day;

  for (const factor of [1, 0.75, 0.5, 0.25]) {
    const scaled = delays.map((delay) => floorToStep(delay * factor));
    const next = simulate(day, places, context, shouldWaitForGolden, scaled).day;
    const isSafe =
      allWarnings(next).every((w) => countOf(next, w) <= countOf(base.day, w)) &&
      next.stops.every((stop, i) => !isFixed(i) || stop.start === base.day.stops[i]!.start);
    if (isSafe) return next;
  }
  return base.day;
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
  if (hardCount(waiting.day) === 0) return spread(day, places, context, true, waiting);
  // Chờ giờ đẹp làm vỡ lịch thì thử không chờ.
  const direct = simulate(day, places, context, false);
  return hardCount(direct.day) < hardCount(waiting.day)
    ? spread(day, places, context, false, direct)
    : spread(day, places, context, true, waiting);
}
