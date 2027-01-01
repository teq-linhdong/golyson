import { describe, expect, it } from 'vitest';

import { daoBePalms, daoLonPalms } from '@/features/voyage/coconut-layout';
import { daoBeCoast } from '@/features/voyage/dao-be-layout';
import { isInPolygon } from '@/features/voyage/geometry';
import { coast } from '@/features/voyage/island-coast';

describe.each([
  ['Đảo Lớn', daoLonPalms(), coast],
  ['Đảo Bé', daoBePalms(), daoBeCoast],
])('rặng dừa %s', (_name, spots, shore) => {
  it('đủ dày để thành hàng', () => {
    expect(spots.length).toBeGreaterThan(15);
  });

  it('gốc cây nào cũng nằm trên đảo', () => {
    expect(spots.every(({ x, z }) => isInPolygon(shore, x, z))).toBe(true);
  });

  it('thân nghiêng ra phía biển', () => {
    // Hàng dừa sau của Đảo Bé lùi sâu, nên dò xa hơn một thân cây.
    const seaward = spots.filter(
      ({ x, z, heading }) =>
        !isInPolygon(shore, x + Math.cos(heading) * 2.8, z + Math.sin(heading) * 2.8),
    );

    expect(seaward.length / spots.length).toBeGreaterThan(0.8);
  });
});

it('chừa mặt bằng cảng Bến Đình', () => {
  expect(daoLonPalms().some(({ x }) => x >= 21 && x <= 39)).toBe(false);
});
