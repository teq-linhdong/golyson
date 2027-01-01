/**
 * Chỗ trồng dừa ven bờ hai đảo (toạ độ x, z của từng đảo). Cây đứng sát mép nước, thân nghiêng ra
 * biển theo ảnh tham khảo. Đoạn bờ được chọn và khoảng cách giữa các cây là ước lượng.
 */

import { shoreline } from './beach-layout';
import { daoBeCoast, daoBePier, daoBeSpots } from './dao-be-layout';
import { isInPolygon, noise } from './geometry';
import { coast } from './island-coast';
import { isOnSlope } from './thoi-loi-layout';

/** `heading` là hướng ra biển, đo bằng radian từ trục +x về phía +z. */
export type PalmSpot = { x: number; z: number; height: number; heading: number };

type Shore = [number, number][];

/** Khoảng cách giữa hai cây dọc bờ. */
const SPACING = 1;
/** Gốc cây lùi vào đất liền so với đường bờ. */
const INSET = 0.45;

/** Rải cây dọc từng đoạn bờ, chỉ giữ chỗ nằm trên đảo và được `isAllowed`. */
function plantAlong(
  stretches: Shore[],
  island: Shore,
  isAllowed: (x: number, z: number) => boolean,
  { setBack = INSET, taller = 0, firstSeed = 0 } = {},
) {
  const spots: PalmSpot[] = [];
  stretches.forEach((shore, stretch) => {
    for (let part = 1; part < shore.length; part++) {
      const [ax, az] = shore[part - 1]!;
      const [bx, bz] = shore[part]!;
      const length = Math.hypot(bx - ax, bz - az);
      const count = Math.floor(length / SPACING);
      // Pháp tuyến của đoạn bờ, quay về phía biển.
      let [nx, nz] = [(bz - az) / length, (ax - bx) / length];
      if (isInPolygon(island, (ax + bx) / 2 + nx * 0.1, (az + bz) / 2 + nz * 0.1)) {
        [nx, nz] = [-nx, -nz];
      }
      for (let step = 0; step < count; step++) {
        const seed = firstSeed + stretch * 100 + part * 10 + step;
        const mix = (step + 0.5 + (noise(seed, 1) - 0.5) * 0.6) / count;
        const inset = setBack + noise(seed, 2) * 0.4;
        const x = ax + (bx - ax) * mix - nx * inset;
        const z = az + (bz - az) * mix - nz * inset;
        if (!isInPolygon(island, x, z) || !isAllowed(x, z)) continue;
        spots.push({
          x,
          z,
          height: 1.45 + taller + noise(seed, 3) * 0.35,
          heading: Math.atan2(nz, nx) + (noise(seed, 4) - 0.5) * 1.1,
        });
      }
    }
  });
  return spots;
}

/** Bờ nam Đảo Lớn, hai bên cảng Bến Đình. */
export function daoLonPalms() {
  const west: Shore = [
    [-5.8, -11.5],
    [-0.9, -13.1],
    [5.5, -11.7],
    [12.4, -9.1],
    [18, -8.2],
    [21, -7],
  ];
  const east: Shore = [
    [39, -5.5],
    [42, -5.5],
    [44.9, -3.6],
    [49.4, -6.9],
    [52.9, -12.1],
    [57.2, -13.4],
    [62, -17],
  ];
  // Chừa mặt bằng cảng và các núi.
  // Góc bờ đã bo tròn nên bỏ những cây rơi ra ngoài nền đất.
  return plantAlong(
    [west, east],
    coast,
    (x, z) => (x < 21 || x > 39) && !isOnSlope(x, z, 0.3) && isInPolygon(shoreline, x, z),
  );
}

/** Đảo Bé: mũi tây, Bãi Ngang và rặng dừa hai hàng sau bãi cát bờ nam. */
export function daoBePalms() {
  const westTip: Shore = [
    [-10, 3],
    [-11.2, 0.4],
    [-9.4, -2.8],
  ];
  const baiNgang: Shore = [
    [-6, -5],
    [-3.8, -6.2],
    [0.2, -6.3],
  ];
  const south: Shore = [
    [9.1, 3],
    [5.6, 5.6],
    [1, 6.6],
    [-3, 6.4],
    [-7, 5],
    [-10, 3],
  ];
  const { phongBa } = daoBeSpots;
  // Chừa lối ra cầu tàu và để cây phong ba đứng riêng.
  const isAllowed = (x: number, z: number) =>
    !(z > 3.5 && Math.abs(x - daoBePier.x) < 0.8) && Math.hypot(x - phongBa.x, z - phongBa.z) > 1.6;
  const front = plantAlong([westTip, baiNgang, south], daoBeCoast, isAllowed, { setBack: 0.75 });
  // Hàng sau cao hơn, chừa mái nhà trong xóm.
  const back = plantAlong(
    [south],
    daoBeCoast,
    (x, z) => isAllowed(x, z) && !(x > -8.2 && x < -0.4),
    { setBack: 1.6, taller: 0.45, firstSeed: 5000 },
  );
  return [...front, ...back];
}
