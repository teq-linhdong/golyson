import { CatmullRomCurve3, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';

import { ferryRoute, ISLAND_X } from '@/features/voyage/ferry-route';
import { shallowness } from '@/features/voyage/ly-son-island';

// Cùng kiểu đường cong với cảnh 3D.
const points = new CatmullRomCurve3(
  ferryRoute.map(([x, z]) => new Vector3(x, 0, z)),
  false,
  'centripetal',
).getSpacedPoints(600);

describe('đường tàu cao tốc', () => {
  it('không chạy vào vùng nước nông ngả xanh lá', () => {
    const inShallows = points.filter(({ x, z }) => shallowness(x - ISLAND_X, z) > 0.05);

    expect(inShallows).toEqual([]);
  });
});
