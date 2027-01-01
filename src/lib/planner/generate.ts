import {
  HARD_WARNINGS,
  PACE_LIMIT,
  allWarnings,
  isEveningOnly,
  scheduleDay,
} from '@/lib/planner/schedule';
import { toMinutes } from '@/lib/planner/time';
import type { DayWindow, PlanContext, PlanPlace, ScheduledDay, Warning } from '@/lib/planner/types';
import type { Theme } from '@/lib/data/schema';

/** Mục 10: chủ đề đã chọn và điểm phổ biến mức 5 đứng trước, rồi đến độ phổ biến. */
export function byPriority(themes: Theme[]) {
  const tier = (p: PlanPlace) =>
    themes.length === 0 || p.popularity === 5 || p.themes.some((t) => themes.includes(t)) ? 0 : 1;
  return (a: PlanPlace, b: PlanPlace) =>
    tier(a) - tier(b) || b.popularity - a.popularity || a.id.localeCompare(b.id);
}

/** Các địa điểm Đảo Bé phải đứng liền nhau: chỉ một lượt đi và về. */
function oneBeVisit(list: PlanPlace[]) {
  const first = list.findIndex((p) => p.island === 'be');
  const last = list.findLastIndex((p) => p.island === 'be');
  return first === -1 || list.slice(first, last + 1).every((p) => p.island === 'be');
}

const offGolden = (warnings: Warning[]) => warnings.filter((w) => w === 'off-golden').length;

/** Sai số khi so hai số lệch là số thực. */
const EPSILON = 1e-9;

type Option = { day: number; list: PlanPlace[]; added: number; size: number };

function bestInsertion(
  place: PlanPlace,
  plan: PlanPlace[][],
  context: PlanContext,
  shouldBeGolden: boolean,
): Option | undefined {
  let best: Option | undefined;
  const beDay = plan.findIndex((list) => list.some((p) => p.island === 'be'));

  context.days.forEach((window, day) => {
    const list = plan[day] ?? [];
    if (list.length >= PACE_LIMIT[context.pace]) return;
    // Địa điểm Đảo Bé gom vào một ngày.
    if (place.island === 'be' && beDay !== -1 && beDay !== day) return;

    const before = scheduleDay(window, list, context);

    for (let index = 0; index <= list.length; index++) {
      const next = [...list.slice(0, index), place, ...list.slice(index)];
      if (!oneBeVisit(next)) continue;

      const after = scheduleDay(window, next, context);
      const warnings = allWarnings(after);
      if (warnings.some((w) => HARD_WARNINGS.includes(w))) continue;
      // Không đẩy điểm đã đúng giờ đẹp ra khỏi giờ đẹp.
      const own = after.stops[index]?.warnings.includes('off-golden') ? 1 : 0;
      if (offGolden(warnings) - own > offGolden(allWarnings(before))) continue;
      if (shouldBeGolden && own) continue;

      const option = { day, list: next, added: after.travel - before.travel, size: list.length };
      if (
        !best ||
        option.added < best.added ||
        (option.added === best.added && option.size < best.size)
      ) {
        best = option;
      }
    }
  });
  return best;
}

/** Mọi cách đổi chỗ hai điểm, hoặc chuyển một điểm sang vị trí hay ngày khác. */
function* moves(plan: PlanPlace[][]): Generator<PlanPlace[][]> {
  const slots = plan.flatMap((list, day) => list.map((place, index) => ({ place, day, index })));
  for (const from of slots) {
    for (const to of slots) {
      if (from.place.id >= to.place.id) continue;
      const next = plan.map((list) => [...list]);
      next[from.day]![from.index] = to.place;
      next[to.day]![to.index] = from.place;
      yield next;
    }
    for (let day = 0; day < plan.length; day++) {
      // Không chuyển điểm cuối cùng đi, để không bỏ trống một ngày.
      if (day !== from.day && plan[from.day]!.length === 1) continue;
      const length = plan[day]!.length - (day === from.day ? 1 : 0);
      for (let index = 0; index <= length; index++) {
        const next = plan.map((list) => [...list]);
        next[from.day]!.splice(from.index, 1);
        next[day]!.splice(index, 0, from.place);
        yield next;
      }
    }
  }
}

/** Càng lệch số điểm giữa các ngày thì càng lớn. */
const unevenness = (plan: PlanPlace[][]) => plan.reduce((sum, list) => sum + list.length ** 2, 0);

const NOON = toMinutes('12:00');
const AFTERNOON = { from: toMinutes('13:00'), to: toMinutes('18:00') };

/** Số điểm buổi sáng lệch bao nhiêu so với phần thời gian buổi sáng của ngày đó. */
function imbalance(window: DayWindow, list: PlanPlace[], day: ScheduledDay) {
  const morning = Math.max(0, Math.min(window.end, NOON) - window.start);
  const afternoon = Math.max(
    0,
    Math.min(window.end, AFTERNOON.to) - Math.max(window.start, AFTERNOON.from),
  );
  if (morning + afternoon === 0) return 0;
  const inMorning = day.stops.filter((stop) => stop.start < NOON).length;
  // Điểm buổi tối không thuộc buổi sáng hay chiều.
  const daytime = list.filter((place) => !isEveningOnly(place)).length;
  return (inMorning - (daytime * morning) / (morning + afternoon)) ** 2;
}

/** Số đo một ngày, và ngày đó có giữ đúng ràng buộc bắt buộc không. */
function measureDay(list: PlanPlace[], day: number, context: PlanContext) {
  const scheduled = scheduleDay(context.days[day]!, list, context);
  const warnings = allWarnings(scheduled);
  const isValid =
    list.length <= PACE_LIMIT[context.pace] &&
    oneBeVisit(list) &&
    !warnings.some((w) => HARD_WARNINGS.includes(w));
  const skew = imbalance(context.days[day]!, list, scheduled);
  return { isValid, travel: scheduled.travel, off: offGolden(warnings), skew };
}

/**
 * Chia đều các ngày: chuyển điểm từ ngày dày sang ngày thưa hơn ít nhất 2 điểm, chọn cách tốn
 * thêm ít đường nhất, không vỡ ràng buộc và không thêm điểm lệch giờ đẹp.
 */
function balance(plan: PlanPlace[][], context: PlanContext): PlanPlace[][] {
  let current = plan;
  for (;;) {
    let best: { plan: PlanPlace[][]; added: number } | undefined;
    const scores = current.map((list, day) => measureDay(list, day, context));
    for (const next of moves(current)) {
      if (unevenness(next) >= unevenness(current)) continue;
      // Đảo Bé gom vào một ngày.
      if (next.filter((list) => list.some((p) => p.island === 'be')).length > 1) continue;
      const nextScores = next.map((list, day) => measureDay(list, day, context));
      if (nextScores.some((score) => !score.isValid)) continue;
      const change = (key: 'travel' | 'off') =>
        nextScores.reduce((sum, score, day) => sum + score[key] - scores[day]![key], 0);
      if (change('off') > 0) continue;
      const added = change('travel');
      if (!best || added < best.added) best = { plan: next, added };
    }
    if (!best) return current;
    current = best.plan;
  }
}

/**
 * Đổi thứ tự hoặc đổi ngày để sáng và chiều cân hơn, chấp nhận đi vòng; đã cân như nhau thì để
 * bớt đi vòng hoặc bớt điểm lệch giờ đẹp. Không bao giờ thêm điểm lệch giờ đẹp, không bỏ hay
 * thêm địa điểm, không làm các ngày lệch nhau hơn.
 */
function improve(plan: PlanPlace[][], context: PlanContext): PlanPlace[][] {
  const measure = (list: PlanPlace[], day: number) => measureDay(list, day, context);

  let current = plan;
  let scores = current.map(measure);
  search: for (;;) {
    for (const next of moves(current)) {
      if (unevenness(next) > unevenness(current)) continue;
      // Đảo Bé gom vào một ngày.
      if (next.filter((list) => list.some((p) => p.island === 'be')).length > 1) continue;
      let travel = 0;
      let off = 0;
      let skew = 0;
      const nextScores = [...scores];
      let isValid = true;
      for (let day = 0; day < next.length && isValid; day++) {
        const list = next[day]!;
        const before = current[day]!;
        if (list.length === before.length && list.every((p, i) => p === before[i])) continue;
        const score = measure(list, day);
        isValid = score.isValid;
        travel += score.travel - scores[day]!.travel;
        off += score.off - scores[day]!.off;
        skew += score.skew - scores[day]!.skew;
        nextScores[day] = score;
      }
      const isMoreEven = skew < -EPSILON;
      const isShorter = skew < EPSILON && travel <= 0 && travel + off < 0;
      if (isValid && off <= 0 && (isMoreEven || isShorter)) {
        current = next;
        scores = nextScores;
        continue search;
      }
    }
    return current;
  }
}

/** Trả về id địa điểm theo từng ngày. Cùng đầu vào thì cùng kết quả. */
export function generatePlan(
  places: PlanPlace[],
  themes: Theme[],
  context: PlanContext,
): string[][] {
  let plan: PlanPlace[][] = context.days.map(() => []);
  const ordered = [...places].sort(byPriority(themes));
  const placed = new Set<string>();

  function insert(place: PlanPlace, shouldBeGolden: boolean) {
    if (placed.has(place.id)) return;
    const option = bestInsertion(place, plan, context, shouldBeGolden);
    if (!option) return;
    plan[option.day] = option.list;
    placed.add(place.id);
  }

  // 1. Giữ chỗ cho điểm phổ biến có giờ đẹp. 2. Chèn phần còn lại, ưu tiên vẫn đúng giờ đẹp.
  for (const place of ordered) if (place.bestHours && place.popularity >= 4) insert(place, true);
  const fill = () => {
    for (const place of ordered) {
      if (place.bestHours) insert(place, true);
      insert(place, false);
    }
  };
  fill();
  // Xếp gọn đường đi có thể trống thêm thời gian cho điểm chưa được xếp.
  let count: number;
  do {
    count = placed.size;
    plan = improve(balance(plan, context), context);
    fill();
  } while (placed.size > count);
  return plan.map((list) => list.map((p) => p.id));
}
