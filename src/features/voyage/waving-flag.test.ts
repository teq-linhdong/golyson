import { describe, expect, it } from 'vitest';

import { flagPixels, flagWave } from './waving-flag-layout';

describe('lá cờ bay', () => {
  it('ảnh cờ nền đỏ, sao vàng ở giữa', () => {
    const data = flagPixels(32, 0xff0000, 0xffff00);
    const pixel = (column: number, row: number) =>
      Array.from(data.slice((row * 48 + column) * 4, (row * 48 + column) * 4 + 4));

    expect(pixel(24, 16)).toEqual([255, 255, 0, 255]);
    expect(pixel(0, 0)).toEqual([255, 0, 0, 255]);
  });

  it('đứng yên thì cờ phẳng, mép sát cột không bao giờ rời cột', () => {
    expect(Math.abs(flagWave(0.7, 3, 0).side)).toBe(0);
    expect(Math.abs(flagWave(0, 3, 1).side)).toBe(0);
  });

  it('chạy thì cờ uốn và đổi dáng theo thời gian', () => {
    expect(flagWave(1, 0, 1).side).not.toBeCloseTo(flagWave(1, 0.1, 1).side);
  });
});
