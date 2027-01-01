import { describe, expect, it } from 'vitest';

import { foamPattern, foamPuff } from './foam-texture';
import { curtainHeight, dropletAt, sprays, trailAt, waterlineHalf } from './ship-wake-layout';

const droplets = (time: number, speed: number) =>
  sprays.flatMap(({ at, count }, layer) =>
    Array.from({ length: count }, (_, index) => ({
      at,
      ...dropletAt(layer, index, time, speed),
    })),
  );

const alphas = (data: Uint8Array) => Array.from(data).filter((_, index) => index % 4 === 3);

describe('bọt nước quanh tàu', () => {
  it('tàu đứng yên thì không hạt nào hiện', () => {
    expect(droplets(12, 0).every((drop) => drop.alpha === 0)).toBe(true);
  });

  it('tàu chạy thì bọt nổi trên mặt nước', () => {
    for (const time of [0, 3.3, 27.9]) {
      expect(droplets(time, 1).every((drop) => drop.y > 0)).toBe(true);
    }
  });

  it('bọt ở hai mạn nằm ngoài thân tàu', () => {
    const alongside = droplets(5, 1).filter((drop) => drop.at === 'side' && drop.x > -3.6);
    expect(alongside.every((drop) => Math.abs(drop.z) > waterlineHalf(drop.x))).toBe(true);
    expect(alongside.some((drop) => drop.z > 0)).toBe(true);
    expect(alongside.some((drop) => drop.z < 0)).toBe(true);
  });

  it('nước trắng ôm mạn cao nhất phía sau mũi và không vượt quá mũi', () => {
    expect(curtainHeight(0.9)).toBeGreaterThan(curtainHeight(-1.5));
    expect(curtainHeight(3.2)).toBe(0);
  });

  it('dải bọt sau đuôi loe rộng và tan dần', () => {
    expect(trailAt(0.5).half).toBeGreaterThan(trailAt(0).half);
    expect(trailAt(0.5).edge).toBeLessThan(trailAt(0).edge);
    expect(trailAt(1)).toMatchObject({ edge: 0, core: 0 });
  });

  it('ảnh bọt có cả chỗ trắng lẫn chỗ hở, cụm bụi nước tan ở mép', () => {
    const pattern = alphas(foamPattern(64));
    expect(Math.min(...pattern)).toBeLessThan(40);
    expect(Math.max(...pattern)).toBeGreaterThan(220);
    expect(alphas(foamPuff(64))[0]).toBe(0);
  });
});
