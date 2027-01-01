import { CatmullRomCurve3, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';

import { ferryRoute, ISLAND_X } from './ferry-route';
import { isInPolygon } from './geometry';
import { coast } from './island-coast';
import { anchoredBoats, anchoredLargeBoats, boatAt, boatLoops } from './moving-boats-layout';

const ferry = new CatmullRomCurve3(
  ferryRoute.map(([x, z]) => new Vector3(x, 0, z)),
  false,
  'centripetal',
).getSpacedPoints(600);

const anchored = [...anchoredBoats, ...anchoredLargeBoats];

describe.each(boatLoops)('tàu cá chạy quanh ($x, $z)', (loop) => {
  const path = Array.from({ length: 200 }, (_, index) => boatAt(loop, index / 3));

  it('không lên đảo, không cắt đường tàu khách, không đâm tàu đang neo', () => {
    const hits = path.filter(
      ({ x, z }) =>
        isInPolygon(coast, x - ISLAND_X, z) ||
        ferry.some((point) => Math.hypot(point.x - x, point.z - z) < 4) ||
        anchored.some(([bx, bz]) => Math.hypot(bx - x, bz - z) < 4),
    );

    expect(hits).toEqual([]);
  });

  it('mũi tàu luôn hướng theo chiều đang chạy', () => {
    const now = boatAt(loop, 5);
    const next = boatAt(loop, 5.1);
    const heading = Math.atan2(-(next.z - now.z), next.x - now.x);

    expect(Math.cos(heading - now.turn)).toBeGreaterThan(0.99);
  });
});
