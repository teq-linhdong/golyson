import { describe, expect, it } from 'vitest';

import { LOOP_SECONDS, voyageAt } from './timeline';

const samples = Array.from({ length: LOOP_SECONDS * 10 }, (_, index) => voyageAt(index / 10));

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

  it('lặp lại sau một vòng', () => {
    expect(voyageAt(LOOP_SECONDS + 10)).toEqual(voyageAt(10));
  });
});
