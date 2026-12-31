import { describe, expect, it } from 'vitest';

import { beachPoints, shoreline } from '@/features/voyage/beach-layout';
import { isInPolygon } from '@/features/voyage/geometry';
import { daoLonPalms } from '@/features/voyage/coconut-layout';
import { basin } from '@/features/voyage/harbor-layout';
import { coast } from '@/features/voyage/island-coast';

const width = ({ shore, edge }: ReturnType<typeof beachPoints>[number]) =>
  Math.hypot(edge[0] - shore[0], edge[1] - shore[1]);

describe('bãi cát Đảo Lớn', () => {
  const points = beachPoints();

  it('bo tròn đường bờ mà gốc dừa vẫn trên đất', () => {
    expect(daoLonPalms().every(({ x, z }) => isInPolygon(shoreline, x, z))).toBe(true);
  });

  it('mép ngoài hầu hết nằm ngoài đảo', () => {
    const open = points.filter((point) => width(point) > 1);
    const outside = open.filter(({ edge }) => !isInPolygon(coast, ...edge));

    expect(outside.length / open.length).toBeGreaterThan(0.9);
  });

  it('không lấn vào vùng nước âu neo đậu', () => {
    expect(points.some(({ edge }) => isInPolygon(basin, ...edge))).toBe(false);
  });

  it('chừa mặt trước cảng Bến Đình', () => {
    const port = points.filter(({ shore: [x, z] }) => x > 26 && x < 39 && z > -8);

    expect(port.every((point) => width(point) === 0)).toBe(true);
  });
});
