import { describe, expect, it } from 'vitest';

import { crossingAt, TRIP_SECONDS, voyageAt } from './timeline';

const samples = Array.from({ length: TRIP_SECONDS * 10 + 1 }, (_, index) => voyageAt(index / 10));

describe('voyageAt', () => {
  it('đi qua đủ các giai đoạn theo thứ tự xuất bến, vượt biển, cập cảng', () => {
    const phases = samples.map((sample) => sample.phase);

    expect([...new Set(phases)]).toEqual([
      'boarding',
      'departing',
      'cruising',
      'docking',
      'arrived',
    ]);
  });

  it('bắt đầu ở Sa Kỳ, kết thúc ở Bến Đình, không chạy lùi và không nhảy cóc', () => {
    expect(samples[0]!.distance).toBe(0);
    expect(samples.at(-1)!.distance).toBe(1);
    for (let index = 1; index < samples.length; index++) {
      const step = samples[index]!.distance - samples[index - 1]!.distance;
      expect(step).toBeGreaterThanOrEqual(-1e-9);
      expect(step).toBeLessThan(0.02);
    }
  });

  it('đứng yên ở hai cảng và tăng giảm tốc khi rời, cập bến', () => {
    for (const { phase, speed } of samples) {
      if (phase === 'boarding' || phase === 'arrived') expect(speed).toBe(0);
      expect(speed).toBeGreaterThanOrEqual(-1e-9);
      expect(speed).toBeLessThanOrEqual(1 + 1e-9);
    }
  });

  it('cập Bến Đình rồi đậu lại chờ khách, không tự lặp', () => {
    const docked = { phase: 'arrived', distance: 1, speed: 0 };

    expect(voyageAt(TRIP_SECONDS)).toEqual(docked);
    expect(voyageAt(TRIP_SECONDS * 3 + 10)).toEqual(docked);
  });
});

describe('crossingAt', () => {
  const crossing = Array.from({ length: 300 }, (_, index) => crossingAt(index / 10));

  it('đi từ Bến Đình tới Đảo Bé, không chạy lùi, không nhảy cóc', () => {
    expect(crossing[0]).toEqual({ leg: 'out', phase: 'crossing', distance: 0, speed: 0 });
    for (let index = 1; index < crossing.length; index++) {
      const step = crossing[index]!.distance - crossing[index - 1]!.distance;
      expect(step).toBeGreaterThanOrEqual(-1e-9);
      expect(step).toBeLessThan(0.02);
    }
  });

  it('cập bến rồi đậu lại, không lặp', () => {
    expect(crossingAt(1000)).toEqual({ leg: 'out', phase: 'landed', distance: 1, speed: 0 });
  });

  it.each([
    ['around', 'touring', 'landed'],
    ['back', 'returning', 'returned'],
    ['island', 'circling', 'returned'],
  ] as const)('chặng %s báo đúng lúc đang chạy và lúc tới nơi', (leg, moving, done) => {
    expect(crossingAt(5, leg).phase).toBe(moving);
    expect(crossingAt(1000, leg).phase).toBe(done);
  });
});
