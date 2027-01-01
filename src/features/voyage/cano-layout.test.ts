import { CatmullRomCurve3, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';

import { CANO_LENGTH, canoRoute, canoRoutes } from '@/features/voyage/cano-layout';
import { DAO_BE, daoBeBeach, daoBeCoast, daoBePier } from '@/features/voyage/dao-be-layout';
import { isInPolygon } from '@/features/voyage/geometry';
import { muCu, seawalls } from '@/features/voyage/harbor-layout';
import { coast } from '@/features/voyage/island-coast';
import { benDinhPier } from '@/features/voyage/ben-dinh-layout';

// Cùng kiểu đường cong với cảnh 3D.
const points = new CatmullRomCurve3(
  canoRoute.map(([x, z]) => new Vector3(x, 0, z)),
  false,
  'centripetal',
).getSpacedPoints(400);

describe('tuyến ca nô', () => {
  it('chạy hoàn toàn trên biển, không cắt qua Đảo Lớn hay Đảo Bé', () => {
    const onLand = points.filter(
      ({ x, z }) =>
        isInPolygon(coast, x, z) ||
        isInPolygon(
          daoBeBeach().map(({ edge }) => edge),
          x - DAO_BE.x,
          z - DAO_BE.z,
        ) ||
        isInPolygon(daoBeCoast, x - DAO_BE.x, z - DAO_BE.z),
    );

    expect(onLand).toEqual([]);
  });

  it('chỗ đậu ở Bến Đình không chạm đầu tây bến tàu', () => {
    const [x] = canoRoute[0]!;

    // Đầu tây bến tàu ở x = 22,5 (xem `ben-dinh-port.ts`).
    expect(x + CANO_LENGTH / 2).toBeLessThan(22.5);
  });

  it('đậu ngoài mép nam sàn cầu tàu Đảo Bé', () => {
    const [, z] = canoRoute.at(-1)!;
    const { head } = daoBePier;

    expect(z - DAO_BE.z).toBeGreaterThan(head.z + head.depth / 2);
  });
});

describe.each(Object.entries(canoRoutes))('chặng ca nô %s', (_leg, route) => {
  const path = new CatmullRomCurve3(
    route.map(([x, z]) => new Vector3(x, 0, z)),
    false,
    'centripetal',
  ).getSpacedPoints(600);

  it('không đâm vào đảo, bãi cát hay sàn cầu tàu Đảo Bé', () => {
    const beach = daoBeBeach().map(({ edge }) => edge);
    const { head } = daoBePier;
    const hits = path.filter(({ x, z }) => {
      const [bx, bz] = [x - DAO_BE.x, z - DAO_BE.z];
      const onPier =
        Math.abs(bx - head.x) < head.width / 2 && Math.abs(bz - head.z) < head.depth / 2;
      return onPier || isInPolygon(coast, x, z) || isInPolygon(beach, bx, bz);
    });

    expect(hits).toEqual([]);
  });
});

it('các chặng nối liền nhau: đi tới đâu thì chặng sau xuất phát từ đó', () => {
  expect(canoRoutes.around[0]).toEqual(canoRoutes.out.at(-1));
  expect(canoRoutes.around.at(-1)).toEqual(canoRoutes.out.at(-1));
  expect(canoRoutes.back[0]).toEqual(canoRoutes.out.at(-1));
  expect(canoRoutes.back.at(-1)).toEqual(canoRoutes.out[0]);
});

it('vòng quanh Đảo Lớn: đi đủ vòng, tránh Hòn Mù Cu, kè âu và bến Bến Đình', () => {
  const path = new CatmullRomCurve3(
    canoRoutes.island.map(([x, z]) => new Vector3(x, 0, z)),
    false,
    'centripetal',
  ).getSpacedPoints(2000);
  const { approach, head } = benDinhPier;
  const walls = seawalls.flat();
  const hits = path.filter(
    ({ x, z }) =>
      isInPolygon(muCu.shore, x, z) ||
      walls.some(([wx, wz]) => Math.hypot(x - wx, z - wz) < 1) ||
      (Math.abs(x - approach.x) < 1 && z > approach.fromZ && z < head.z) ||
      (Math.abs(x - head.x) < head.length / 2 && Math.abs(z - head.z) < head.depth),
  );

  expect(hits).toEqual([]);
  // Đường đi bao trọn đảo ở cả bốn phía.
  const xs = path.map(({ x }) => x);
  const zs = path.map(({ z }) => z);
  expect(Math.min(...xs)).toBeLessThan(Math.min(...coast.map(([x]) => x)));
  expect(Math.max(...xs)).toBeGreaterThan(Math.max(...muCu.shore.map(([x]) => x)));
  expect(Math.min(...zs)).toBeLessThan(Math.min(...coast.map(([, z]) => z)));
  expect(Math.max(...zs)).toBeGreaterThan(Math.max(...coast.map(([, z]) => z)));
  expect(canoRoutes.island[0]).toEqual(canoRoutes.out[0]);
  expect(canoRoutes.island.at(-1)).toEqual(canoRoutes.out[0]);
});
