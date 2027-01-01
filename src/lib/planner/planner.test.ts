import { describe, expect, test } from 'vitest';

import { buildContext } from '@/lib/planner/context';
import { generatePlan } from '@/lib/planner/generate';
import { HARD_WARNINGS, allWarnings, scheduleDay } from '@/lib/planner/schedule';
import { toMinutes } from '@/lib/planner/time';
import type { PlanContext, PlanPlace } from '@/lib/planner/types';

const port = { lat: 15.38, lng: 109.1 };
const dock = { lat: 15.43, lng: 109.08 };

function place(id: string, extra: Partial<PlanPlace> = {}): PlanPlace {
  return {
    id,
    name: id,
    island: 'lon',
    lat: 15.38,
    lng: 109.11,
    themes: ['thien-nhien'],
    popularity: 3,
    openHours: [{ from: '00:00', to: '23:59' }],
    durationMinutes: 60,
    ...extra,
  };
}

function context(input: Partial<Parameters<typeof buildContext>[0]> = {}): PlanContext {
  return buildContext({
    dayCount: 2,
    pace: 'vua',
    stay: port,
    port,
    arrival: toMinutes('08:40'),
    departure: toMinutes('14:00'),
    boats: {
      port,
      dock,
      duration: 15,
      toBe: [toMinutes('07:00')],
      fromBe: [toMinutes('11:30'), toMinutes('15:00')],
    },
    ...input,
  });
}

function schedules(places: PlanPlace[], ctx: PlanContext, plan: string[][]) {
  return plan.map((ids, day) =>
    scheduleDay(
      ctx.days[day]!,
      ids.map((id) => places.find((p) => p.id === id)!),
      ctx,
    ),
  );
}

const many = Array.from({ length: 30 }, (_, i) =>
  place(`p${String(i).padStart(2, '0')}`, { popularity: (i % 5) + 1 }),
);

describe('ràng buộc bắt buộc', () => {
  test('không có lịch nào vi phạm giờ tàu, giờ mở cửa hay trùng giờ', () => {
    const ctx = context({ dayCount: 3 });
    const days = schedules(many, ctx, generatePlan(many, [], ctx));
    days.forEach((day, index) => {
      expect(allWarnings(day).filter((w) => HARD_WARNINGS.includes(w))).toEqual([]);
      let previous = ctx.days[index]!.start;
      for (const stop of day.stops) {
        expect(stop.start).toBeGreaterThanOrEqual(previous);
        expect(stop.end).toBeLessThanOrEqual(ctx.days[index]!.end);
        previous = stop.end;
      }
    });
  });

  test('mỗi địa điểm chỉ một lần, không quá nhịp đi', () => {
    const plan = generatePlan(many, [], context({ pace: 'thong', dayCount: 7 }));
    const all = plan.flat();
    expect(new Set(all).size).toBe(all.length);
    for (const day of plan) expect(day.length).toBeLessThanOrEqual(4);
  });

  test('không xếp tham quan vào giờ ăn trưa', () => {
    const ctx = context({ dayCount: 3 });
    for (const day of schedules(many, ctx, generatePlan(many, [], ctx))) {
      for (const stop of day.stops) {
        const hasOverlap = stop.start < toMinutes('13:00') && stop.end > toMinutes('11:30');
        expect(hasOverlap).toBe(false);
      }
    }
  });

  test('địa điểm đóng cửa suốt khung tham quan thì không được xếp', () => {
    const closed = place('dong', { openHours: [{ from: '00:00', to: '04:00' }] });
    expect(generatePlan([closed], [], context()).flat()).toEqual([]);
  });

  test('đi về trong ngày mà tàu đến muộn thì không còn gì để xếp', () => {
    const ctx = context({
      dayCount: 1,
      arrival: toMinutes('12:40'),
      departure: toMinutes('14:00'),
    });
    expect(generatePlan(many, [], ctx)).toEqual([[]]);
  });

  test('Đảo Bé đi tàu sang và kịp chuyến về', () => {
    const be = place('be', { island: 'be', ...dock, popularity: 5, durationMinutes: 180 });
    const ctx = context();
    const plan = generatePlan([be, ...many], [], ctx);
    const day = plan.findIndex((ids) => ids.includes('be'));
    expect(day).toBe(1); // ngày đầu tàu ra đảo cập bến sau chuyến sang Đảo Bé
    const result = schedules([be, ...many], ctx, plan)[day]!;
    expect(result.stops.find((s) => s.id === 'be')?.boat).toBe(toMinutes('07:00'));
    expect(allWarnings(result)).not.toContain('no-boat');
    expect(
      result.returnBoat ?? result.stops.find((s) => s.id !== 'be' && s.boat)?.boat,
    ).toBeDefined();
  });

  test('không đủ thời gian cho Đảo Bé thì bỏ qua', () => {
    const be = place('be', { island: 'be', ...dock, popularity: 5 });
    expect(generatePlan([be], [], context({ dayCount: 1 }))).toEqual([[]]);
  });
});

describe('thứ tự ưu tiên', () => {
  const oneSlot = () =>
    context({ dayCount: 1, arrival: toMinutes('07:00'), departure: toMinutes('09:45') });

  test('chỗ ít thì điểm phổ biến hơn được chọn', () => {
    const places = [place('a', { popularity: 2 }), place('b', { popularity: 4 })];
    expect(generatePlan(places, [], oneSlot())).toEqual([['b']]);
  });

  test('chủ đề đã chọn đứng trước, trừ điểm mức 5', () => {
    const sea = place('bien', { themes: ['bien'], popularity: 2 });
    expect(generatePlan([place('a', { popularity: 4 }), sea], ['bien'], oneSlot())).toEqual([
      ['bien'],
    ]);
    expect(generatePlan([place('a', { popularity: 5 }), sea], ['bien'], oneSlot())).toEqual([
      ['a'],
    ]);
  });

  test('không điểm nào khớp chủ đề thì vẫn có lịch', () => {
    expect(generatePlan([place('a')], ['am-thuc'], context()).flat()).toEqual(['a']);
  });

  test('hai điểm cùng giờ đẹp được chia vào hai ngày', () => {
    const sunset = [{ from: '17:00', to: '17:30' }];
    const places = [
      place('a', { popularity: 5, bestHours: sunset }),
      place('b', { popularity: 5, bestHours: sunset }),
    ];
    const ctx = context({ dayCount: 2, departure: toMinutes('20:00') });
    const plan = generatePlan(places, [], ctx);
    expect(plan.map((day) => day.length)).toEqual([1, 1]);
    for (const day of schedules(places, ctx, plan)) expect(allWarnings(day)).toEqual([]);
  });

  test('nhiều ngày thì chia đều, không để trống ngày cuối', () => {
    const places = many.slice(0, 10);
    const ctx = context({ dayCount: 7, departure: toMinutes('16:00') });
    const sizes = generatePlan(places, [], ctx).map((day) => day.length);
    expect(sizes.reduce((sum, size) => sum + size, 0)).toBe(10);
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(1);
    expect(Math.max(...sizes)).toBeLessThanOrEqual(2);
  });

  test('cùng đầu vào thì cùng kết quả', () => {
    expect(generatePlan([...many].reverse(), [], context())).toEqual(
      generatePlan(many, [], context()),
    );
  });
});

test('khách sửa lịch quá giờ tàu về thì cảnh báo, giữ nguyên thứ tự', () => {
  const ctx = context({ dayCount: 1 });
  const day = scheduleDay(ctx.days[0]!, many.slice(0, 7), ctx);
  expect(day.stops.map((s) => s.id)).toEqual(many.slice(0, 7).map((p) => p.id));
  expect(allWarnings(day)).toContain('late');
  expect(day.warnings).toContain('over-pace');
});

test('lịch đề xuất không còn chỗ đổi điểm nào để bớt đường đi', () => {
  // Các điểm rải hai phía để thứ tự chèn lần lượt dễ sinh đường vòng.
  const places = Array.from({ length: 12 }, (_, i) =>
    place(`p${i}`, {
      lat: 15.37 + ((i * 7) % 5) * 0.008,
      lng: 109.09 + ((i * 5) % 12) * 0.005,
      popularity: (i % 5) + 1,
    }),
  );
  const ctx = context({ dayCount: 3 });
  const plan = generatePlan(places, [], ctx);
  const total = (next: string[][]) => {
    const days = schedules(places, ctx, next);
    const isBroken = days.some((day) => allWarnings(day).some((w) => HARD_WARNINGS.includes(w)));
    return isBroken ? Infinity : days.reduce((sum, day) => sum + day.travel, 0);
  };
  const best = total(plan);
  const ids = plan.flat();
  for (const a of ids) {
    for (const b of ids) {
      const swapped = plan.map((day) => day.map((id) => (id === a ? b : id === b ? a : id)));
      expect(total(swapped)).toBeGreaterThanOrEqual(best);
    }
  }
});

describe('điểm có nhiều khung giờ đẹp', () => {
  const twice = [
    { from: '05:00', to: '06:00' },
    { from: '17:00', to: '18:00' },
  ];
  const ctx = context({ departure: toMinutes('20:00') });
  const visit = (start: string) => {
    const day = { ...ctx.days[1]!, start: toMinutes(start) };
    return scheduleDay(day, [place('a', { bestHours: twice })], ctx).stops[0]!;
  };

  test('kịp khung sớm thì đi khung sớm', () => {
    expect(visit('04:45').start).toBeLessThanOrEqual(toMinutes('06:00'));
    expect(visit('04:45').warnings).toEqual([]);
  });

  test('lỡ khung sớm thì đợi khung sau', () => {
    expect(visit('08:00').start).toBe(toMinutes('17:00'));
    expect(visit('08:00').warnings).toEqual([]);
  });

  test('lỡ mọi khung thì vào ngay và cảnh báo', () => {
    const late = visit('18:10');
    expect(late.start).toBeLessThan(toMinutes('19:30'));
    expect(late.warnings).toContain('off-golden');
  });
});

describe('điểm chỉ mở buổi tối', () => {
  const market = place('cho', {
    openHours: [{ from: '18:00', to: '23:59' }],
    bestHours: [{ from: '18:00', to: '19:30' }],
  });

  test('xếp sau 18:00 và được về muộn, không cảnh báo', () => {
    const ctx = context();
    const plan = generatePlan([market, place('a')], [], ctx);
    const days = schedules([market, place('a')], ctx, plan);
    const stop = days[0]!.stops.find((s) => s.id === 'cho')!;
    expect(stop.start).toBeGreaterThanOrEqual(toMinutes('18:00'));
    expect(days.flatMap(allWarnings)).toEqual([]);
  });

  test('ngày về không còn buổi tối thì không xếp', () => {
    expect(generatePlan([market], [], context({ dayCount: 1 }))).toEqual([[]]);
  });

  test('điểm ban ngày vẫn không được quá 19:00', () => {
    const ctx = context();
    const late = { ...ctx.days[0]!, start: toMinutes('19:00') };
    expect(allWarnings(scheduleDay(late, [place('a')], ctx))).toContain('late');
  });
});

describe('dàn thời gian rảnh ra cả ngày', () => {
  const ctx = context({ departure: toMinutes('20:00') });
  const day = { ...ctx.days[1]!, start: toMinutes('06:00') };
  const times = (places: PlanPlace[], window = day) =>
    scheduleDay(window, places, ctx).stops.map((stop) => stop.start);
  const three = [place('a'), place('b'), place('c')];

  test('không có giờ đẹp thì giãn đều từ sáng đến chiều, không cảnh báo', () => {
    const starts = times(three);
    expect(starts[0]).toBeGreaterThanOrEqual(toMinutes('08:00'));
    expect(starts[2]).toBeGreaterThanOrEqual(toMinutes('13:00'));
    expect(allWarnings(scheduleDay(day, three, ctx))).toEqual([]);
  });

  test('điểm có giờ đẹp giữ nguyên giờ, điểm khác giãn ra giữa', () => {
    const sunset = place('z', { bestHours: [{ from: '17:00', to: '18:00' }] });
    const [first, second, last] = times([place('a'), place('b'), sunset]);
    expect(last).toBe(toMinutes('17:00'));
    expect(second! - first!).toBeGreaterThanOrEqual(180);
  });

  test('đã chọn giờ xuất phát thì đi điểm đầu ngay', () => {
    const [first] = times(three, { ...day, isLeaveSet: true });
    expect(first).toBeLessThan(toMinutes('06:30'));
  });

  test('lịch đề xuất chia cả sáng lẫn chiều', () => {
    const places = many.slice(0, 6);
    const full = context({ dayCount: 3, departure: toMinutes('20:00') });
    const middle = schedules(places, full, generatePlan(places, [], full))[1]!;
    const mornings = middle.stops.filter((stop) => stop.start < toMinutes('12:00'));
    expect(mornings.length).toBeGreaterThan(0);
    expect(mornings.length).toBeLessThan(middle.stops.length);
  });
});

describe('lý do phải chờ trước một điểm', () => {
  const day = () => context({ departure: toMinutes('19:00') }).days[1]!;
  // Khách đã chọn giờ xuất phát: điểm đầu đi ngay, không dàn thêm giờ rảnh trước đó.
  const waits = (...places: PlanPlace[]) =>
    scheduleDay({ ...day(), isLeaveSet: true }, places, context()).stops.map((stop) => stop.wait);

  test.each([
    ['chờ giờ đẹp', { bestHours: [{ from: '17:00', to: '18:00' }] }, ['golden']],
    ['chờ mở cửa', { openHours: [{ from: '09:00', to: '17:00' }] }, ['open']],
  ])('%s', (_, extra, expected) => {
    expect(waits(place('a', extra))).toEqual([expected]);
  });

  test('bị đẩy qua giờ ăn trưa và ăn tối', () => {
    // Ngày hết lúc 14:00 nên không còn giờ rảnh để dàn.
    const full = { ...day(), end: toMinutes('14:00') };
    const long = [place('a', { durationMinutes: 360 }), place('b')];
    expect(scheduleDay(full, long, context()).stops[1]!.wait).toEqual(['lunch']);
    const late = { openHours: [{ from: '16:30', to: '23:00' }] };
    expect(waits(place('a', late), place('b'))[1]).toEqual(['dinner']);
  });

  test('chờ dưới 30 phút thì không ghi', () => {
    expect(waits(place('a', { openHours: [{ from: '05:20', to: '23:00' }] }))).toEqual([undefined]);
  });
});
