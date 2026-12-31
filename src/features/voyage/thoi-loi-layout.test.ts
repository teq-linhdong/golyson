import { describe, expect, it } from 'vitest';

import { elevations } from '@/features/voyage/island-dem';
import {
  elevationAt,
  flagpole,
  flagpoleSpot,
  FOOT,
  geo,
  heightAt,
  HON_VUNG,
  isOnSlope,
  lake,
  lakeShore,
  RISE,
} from '@/features/voyage/thoi-loi-layout';

describe('mặt bằng núi Thới Lới', () => {
  it('lưới độ cao đều hàng, đỉnh khoảng 165–170 m', () => {
    for (const row of elevations) expect(row).toHaveLength(elevations[0]!.length);
    expect(Math.max(...elevations.flat())).toBeGreaterThanOrEqual(160);
    expect(Math.max(...elevations.flat())).toBeLessThanOrEqual(175);
  });

  it('lòng hồ rộng khoảng 10 ha', () => {
    const shore = lakeShore();
    const twice = shore.reduce((sum, [x, z], index) => {
      const [nextX, nextZ] = shore[(index + 1) % shore.length]!;
      return sum + x * nextZ - nextX * z;
    }, 0);
    const hectares = (Math.abs(twice) / 2 / 17 ** 2) * 100;

    expect(hectares).toBeGreaterThan(9.5);
    expect(hectares).toBeLessThan(10.5);
  });

  it('địa hình không nhô lên khỏi mặt hồ', () => {
    for (const [x, z] of [...lakeShore(), [lake.x, lake.z] as const]) {
      expect(heightAt(x, z)).toBeLessThan(lake.level * RISE);
    }
  });

  it('cột cờ đặt theo toạ độ, trên sườn bắc và không bị sườn núi lấn', () => {
    const [x, z] = geo(15.3894996, 109.1277867);
    const spot = flagpoleSpot();

    expect([spot.x, spot.z]).toEqual([x, z]);
    expect(z).toBeLessThan(lake.z);
    expect(elevationAt(x, z)).toBeGreaterThan(60);
    expect(spot.y).toBeGreaterThanOrEqual(heightAt(x, z));
    expect(flagpole.height).toBeCloseTo(1.07, 2);
  });

  it('chỉ nhận điểm trên núi', () => {
    expect(isOnSlope(...geo(15.3842, 109.1263))).toBe(true);
    expect(isOnSlope(...geo(15.3845561, 109.103442))).toBe(true);
    expect(isOnSlope(...geo(15.3775, 109.12))).toBe(false);
    expect(isOnSlope(0, 0)).toBe(false);
  });

  it('Hòn Vung dời khỏi chỗ cảng Bến Đình', () => {
    const { x, z, shift } = HON_VUNG;

    expect(elevationAt(x, z)).toBeLessThanOrEqual(FOOT);
    expect(elevationAt(x, z - shift)).toBeGreaterThan(40);
  });
});
