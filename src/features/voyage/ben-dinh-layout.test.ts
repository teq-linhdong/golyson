import { CatmullRomCurve3, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';

import { benDinhPier } from '@/features/voyage/ben-dinh-layout';
import { canoRoute } from '@/features/voyage/cano-layout';
import { ferryRoute, ISLAND_X } from '@/features/voyage/ferry-route';
import { SHIP_SCALE } from '@/features/voyage/ship-scale';

// Cùng kiểu đường cong với cảnh 3D, đổi về toạ độ của đảo.
const arrival = new CatmullRomCurve3(
  ferryRoute.map(([x, z]) => new Vector3(x - ISLAND_X, 0, z)),
  false,
  'centripetal',
).getSpacedPoints(600);

const { approach, head } = benDinhPier;
const south = head.z + head.depth / 2;
/** Nửa bề ngang tàu cao tốc trong mô hình. */
const HALF_BEAM = 0.8 * SHIP_SCALE;

describe('cầu tàu Bến Đình', () => {
  it('tàu cao tốc vào bến không đâm qua cầu', () => {
    const hits = arrival.filter(
      ({ x, z }) =>
        x > head.x - head.length / 2 - HALF_BEAM &&
        x < head.x + head.length / 2 + HALF_BEAM &&
        z < south + HALF_BEAM,
    );

    expect(hits).toEqual([]);
  });

  it('tàu dừng sát mép nam của bến', () => {
    const [, z] = ferryRoute.at(-1)!;

    expect(z - HALF_BEAM - south).toBeLessThan(0.4);
  });

  it('chỗ đậu của ca nô không chạm cầu dẫn', () => {
    const [x] = canoRoute[0]!;

    expect(x + 1).toBeLessThan(approach.x - approach.width / 2);
  });
});
