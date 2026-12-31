import { describe, expect, it } from 'vitest';

import { daoBeCoast, daoBeSpots } from '@/features/voyage/dao-be-layout';
import { isInPolygon } from '@/features/voyage/geometry';

describe('mặt bằng Đảo Bé', () => {
  it('rộng khoảng 0,69 km² theo tỉ lệ 17 đơn vị = 1 km', () => {
    const doubled = daoBeCoast.reduce((sum, [x, z], index) => {
      const [nextX, nextZ] = daoBeCoast[(index + 1) % daoBeCoast.length]!;
      return sum + x * nextZ - nextX * z;
    }, 0);

    const squareKm = Math.abs(doubled) / 2 / 17 ** 2;

    expect(squareKm).toBeCloseTo(0.69, 1);
  });

  it.each(Object.entries(daoBeSpots))('địa điểm %s nằm trên đảo', (_name, { x, z }) => {
    expect(isInPolygon(daoBeCoast, x, z)).toBe(true);
  });
});
