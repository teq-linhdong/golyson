import { describe, expect, it } from 'vitest';

import { BLUE_VILLAGE, houseAt, TILE_VILLAGE } from '@/features/voyage/houses';

const spots = Array.from({ length: 200 }, (_, index) => [index * 1.15, -(index % 9)] as const);

describe('dáng nhà dân', () => {
  it('cùng một chỗ thì lần nào cũng dựng giống nhau', () => {
    expect(houseAt(3, -4, TILE_VILLAGE)).toEqual(houseAt(3, -4, TILE_VILLAGE));
  });

  it('làng Đảo Bé chỉ sơn trắng và xanh', () => {
    const colors = spots.flatMap(([x, z]) => {
      const { wall, roof } = houseAt(x, z, BLUE_VILLAGE);
      return [wall, roof];
    });

    expect(new Set(colors)).toEqual(new Set(['white', 'sky', 'hull', 'azure']));
  });

  it('phần lớn là nhà mái dốc', () => {
    const flat = spots.filter(([x, z]) => houseAt(x, z, TILE_VILLAGE).hasFlatRoof);

    expect(flat.length / spots.length).toBeLessThan(0.3);
  });
});
