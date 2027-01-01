/**
 * Mặt bằng Đảo Bé (An Bình), cùng hệ toạ độ và tỉ lệ với Đảo Lớn (xem `harbor-layout.ts`).
 *
 * Tâm đảo 15.4298°N 109.0820°E, diện tích khoảng 0,69 km² (≈ 199 đơn vị vuông). Hình dạng và
 * hướng suy từ ảnh chụp trên cao. Toạ độ chưa kiểm chứng.
 */

import type { BeachPoint } from './beach-layout';

export const DAO_BE = { x: -34, z: -115 };

/** Đường bờ, toạ độ tính từ tâm đảo. */
export const daoBeCoast: [number, number][] = [
  [-11.2, 0.4],
  [-9.4, -2.8],
  [-6, -5],
  [-3.8, -6.2],
  [0.2, -6.3],
  [5, -6],
  [8.8, -3.8],
  [10.2, -0.4],
  [9.1, 3],
  [5.6, 5.6],
  [1, 6.6],
  [-3, 6.4],
  [-7, 5],
  [-10, 3],
];

/** Từ cạnh này (cạnh `i` nối điểm `i` với điểm kế) tới hết vòng là bờ nam, có bãi cát. */
export const FIRST_SANDY_EDGE = 7;

/** Mép trong của bãi (tỉ lệ từ tâm đảo) và bề rộng lớn nhất của bãi. */
const BEACH_SHORE = 0.9;
const BEACH_WIDTH = 0.42;
const STEPS = 8;

const isSouthCorner = (index: number) => index > FIRST_SANDY_EDGE;

/** Vách đá của đảo: bờ nam lùi vào trong để bãi cát thoải phủ ra ngoài. */
export const daoBeCliff: [number, number][] = daoBeCoast.map(([x, z], index) =>
  isSouthCorner(index) ? [x * BEACH_SHORE, z * BEACH_SHORE] : [x, z],
);

/** Điểm trên đường cong mềm (Catmull-Rom) đi qua các điểm đường bờ. */
function curve(edge: number, t: number): [number, number] {
  const at = (index: number) => daoBeCoast[(index + daoBeCoast.length) % daoBeCoast.length]!;
  const [a, b, c, d] = [at(edge - 1), at(edge), at(edge + 1), at(edge + 2)];
  const blend = (axis: 0 | 1) =>
    0.5 *
    (2 * b[axis] +
      (c[axis] - a[axis]) * t +
      (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis]) * t * t +
      (3 * b[axis] - a[axis] - 3 * c[axis] + d[axis]) * t * t * t);
  return [blend(0), blend(1)];
}

/**
 * Mặt bằng bãi cát trắng, chạy vòng quanh đảo bắt đầu từ đầu đông của bờ nam. Bề rộng lượn sóng,
 * thu dần về 0 ở hai đầu; bờ bắc không có bãi (`edge` trùng `shore`).
 */
export function daoBeBeach(): BeachPoint[] {
  const count = daoBeCoast.length;
  const southSteps = (count - FIRST_SANDY_EDGE) * STEPS;
  return Array.from({ length: count * STEPS }, (_, step) => {
    const [x, z] = curve(FIRST_SANDY_EDGE + Math.floor(step / STEPS), (step % STEPS) / STEPS);
    const along = step / southSteps;
    const taper = along < 1 ? Math.min(1, Math.sin(Math.PI * along) * 2.2) : 0;
    const wave = 1 + Math.sin(along * 23) * 0.16 + Math.sin(along * 53) * 0.07;
    const out = BEACH_SHORE + BEACH_WIDTH * Math.max(0, taper) * wave;
    return { shore: [x * BEACH_SHORE, z * BEACH_SHORE], edge: [x * out, z * out] };
  });
}

/** Địa điểm có toạ độ trong `data/places.json`, tính từ tâm đảo. */
export const daoBeSpots = {
  muralVillage: { x: -4.3, z: 4.3 },
  baiNgang: { x: -3.8, z: -5.4 },
  phongBa: { x: -7.9, z: 0.2 },
};

/**
 * Cầu tàu theo ảnh: đường dẫn dài từ xóm ra sàn bê tông rộng lệch về phía đông. Kích thước là ước
 * lượng.
 */
export const daoBePier = {
  x: -3,
  /** Chỗ đường dẫn bắt đầu, trong xóm. */
  rootZ: 5.2,
  head: { x: -2.1, z: 15, width: 2.6, depth: 2 },
};
