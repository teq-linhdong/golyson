import { describe, expect, it } from 'vitest';

import { isInPolygon } from '@/features/voyage/geometry';
import {
  crater,
  FLOOR,
  FLOOR_EDGE,
  isOnThoiLoi,
  lakeShore,
  outline,
  rimHeight,
} from '@/features/voyage/thoi-loi-layout';

/** Bề rộng sườn ngoài theo một hướng: từ chân núi tới vành miệng. */
const flankWidth = (angle: number) => {
  const radius = outline(angle);
  return Math.hypot(
    Math.sin(angle) * radius - crater.x - Math.sin(angle) * crater.radius,
    Math.cos(angle) * radius - crater.z - Math.cos(angle) * crater.radius,
  );
};

describe('mặt bằng núi Thới Lới', () => {
  it('chân núi rộng khoảng 1,2 km² theo tỉ lệ 17 đơn vị = 1 km', () => {
    const steps = 360;
    let area = 0;
    for (let index = 0; index < steps; index++) {
      area += (outline((index / steps) * Math.PI * 2) ** 2 * Math.PI) / steps;
    }

    expect(area / 17 ** 2).toBeCloseTo(1.2, 1);
  });

  it('miệng núi lệch tây nam, chừa vai rộng ở phía đông bắc', () => {
    expect(flankWidth(Math.PI * 0.75)).toBeGreaterThan(flankWidth(Math.PI * 1.75) * 1.5);
  });

  it.each([0, 1, 2, 3, 4, 5, 6])('vành miệng cao hơn đáy ở hướng %s rad', (angle) => {
    expect(rimHeight(angle)).toBeGreaterThan(FLOOR);
  });

  it('cả hồ và bờ hồ nằm trên đáy phẳng', () => {
    for (const [x, z] of lakeShore(1.08)) {
      expect(Math.hypot(x - crater.x, z - crater.z)).toBeLessThan(crater.radius * FLOOR_EDGE);
    }
    expect(isInPolygon(lakeShore(), crater.x, crater.z)).toBe(true);
  });

  it('chỉ nhận điểm nằm trong chân núi', () => {
    expect(isOnThoiLoi(0, 0)).toBe(true);
    expect(isOnThoiLoi(0, 12)).toBe(false);
  });
});
