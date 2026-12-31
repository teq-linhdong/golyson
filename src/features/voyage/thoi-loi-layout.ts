/**
 * Địa hình các núi trên Đảo Lớn (-z là hướng bắc), lấy từ lưới độ cao thật (`island-dem.ts`), cùng
 * hồ và cột cờ trên Thới Lới. Độ cao phóng đại khoảng 2,3 lần (6,6 đơn vị ứng với 169 m) để núi
 * không dẹt, nên mặt ruộng cao khoảng 23 m trùng với mặt đất 0,9 của đảo.
 */

import { shapeGiengTien } from './gieng-tien-layout';
import { DEM, elevations } from './island-dem';

export type Point = { x: number; y: number; z: number };

/** Số đơn vị mô hình cho một mét độ cao. */
export const RISE = 6.6 / 169;

/** Cao hơn mức này (mét) thì là sườn núi, thấp hơn là ruộng và nhà. */
export const FOOT = 32;

/** Đổi vĩ độ, kinh độ sang toạ độ (x, z) của đảo. */
export const geo = (lat: number, lng: number): [number, number] => [
  31 + (lng - 109.1175) * 107.33 * 17,
  -23 - (lat - 15.3808) * 110.6 * 17,
];

/** Vùng có số liệu độ cao. */
export const bounds = (() => {
  const [minX, minZ] = geo(DEM.north, DEM.west);
  const [maxX, maxZ] = geo(DEM.south, DEM.east);
  return { minX, maxX, minZ, maxZ };
})();

/**
 * Cảng Bến Đình đang đặt trùng chỗ Hòn Vung thật (vị trí cảng còn chờ xác nhận), nên Hòn Vung được
 * dời lên phía bắc `HON_VUNG.shift` đơn vị.
 */
export const HON_VUNG = { x: 31.6, z: -10.1, radius: 5.5, shift: 10 };

/** Độ cao (mét) tại (x, z) như trên mô hình, đã tính việc dời Hòn Vung. */
export function elevationAt(x: number, z: number) {
  const { x: hillX, z: hillZ, radius, shift } = HON_VUNG;
  if (Math.hypot(x - hillX, z - (hillZ - shift)) < radius) return sample(x, z + shift);
  const elevation = sample(x, z);
  if (Math.hypot(x - hillX, z - hillZ) < radius) return Math.min(elevation, FOOT);
  return shapeGiengTien(x, z, elevation);
}

/** Độ cao thật (mét) tại (x, z), nội suy giữa các điểm lưới; ngoài lưới là 0. */
function sample(x: number, z: number) {
  const { minX, maxX, minZ, maxZ } = bounds;
  if (x < minX || x > maxX || z < minZ || z > maxZ) return 0;
  const column = ((x - minX) / (maxX - minX)) * (elevations[0]!.length - 1);
  const row = ((z - minZ) / (maxZ - minZ)) * (elevations.length - 1);
  const [left, top] = [Math.floor(column), Math.floor(row)];
  const [right, bottom] = [
    Math.min(left + 1, elevations[0]!.length - 1),
    Math.min(top + 1, elevations.length - 1),
  ];
  const [u, v] = [column - left, row - top];
  const north = elevations[top]![left]! * (1 - u) + elevations[top]![right]! * u;
  const south = elevations[bottom]![left]! * (1 - u) + elevations[bottom]![right]! * u;
  return north * (1 - v) + south * v;
}

/**
 * Hồ nước trên đỉnh: bầu dục khoảng 10 ha, cạnh nam đông nam là đập thẳng. Vị trí theo vùng phẳng
 * trên lưới độ cao và bản đồ; diện tích do chủ dự án cung cấp.
 */
const [lakeX, lakeZ] = geo(15.3826, 109.13);
export const lake = {
  x: lakeX,
  z: lakeZ,
  radiusX: 2.9,
  radiusZ: 3.3,
  damAngle: 0.45,
  damDistance: 2.75,
  /** Mực nước (mét). */
  level: 112,
};

/** Đường bờ hồ (x, z), phóng theo `scale` quanh tâm hồ. */
export function lakeShore(scale = 1): [number, number][] {
  const [dirX, dirZ] = [Math.sin(lake.damAngle), Math.cos(lake.damAngle)];
  return Array.from({ length: 36 }, (_, index) => {
    const turn = (index / 36) * Math.PI * 2;
    const x = Math.cos(turn) * lake.radiusX * scale;
    const z = Math.sin(turn) * lake.radiusZ * scale;
    // Phần lấn qua đập được ép về đúng mặt đập.
    const over = Math.max(0, x * dirX + z * dirZ - lake.damDistance * scale);
    return [lake.x + x - dirX * over, lake.z + z - dirZ * over];
  });
}

/** Độ cao mặt núi trên mô hình; đáy hồ được hạ xuống dưới mực nước. */
export function heightAt(x: number, z: number) {
  const inLake = Math.hypot((x - lake.x) / lake.radiusX, (z - lake.z) / lake.radiusZ) < 1.15;
  const elevation = elevationAt(x, z);
  return (inLake ? Math.min(elevation, lake.level - 3) : elevation) * RISE;
}

/** Điểm (x, z) có nằm trên núi (nới thêm `margin`) không. */
export const isOnSlope = (x: number, z: number, margin = 0) =>
  [
    [x, z],
    [x - margin, z],
    [x + margin, z],
    [x, z - margin],
    [x, z + margin],
  ].some(([px, pz]) => elevationAt(px!, pz!) > FOOT);

/**
 * Cột cờ theo toạ độ trên Google Maps (15.3895°N 109.1278°E, chưa kiểm chứng tại chỗ). Cột cao
 * 27,4 m (chủ dự án cung cấp), đổi theo cùng tỉ lệ độ cao với núi.
 */
const [poleX, poleZ] = geo(15.3894996, 109.1277867);
const height = 27.4 * RISE;
/** Độ cao mô hình gốc trước khi thu, tính từ mặt sân tới đỉnh lá cờ. */
const scale = height / 4.22;
export const flagpole = { x: poleX, z: poleZ, height, scale, radius: 1.4 * scale };

/** Tâm sân cột cờ, đặt ngang điểm cao nhất dưới sân để sườn núi không lấn lên. */
export function flagpoleSpot(): Point {
  const { x, z, radius } = flagpole;
  const around = Array.from({ length: 8 }, (_, index) => {
    const angle = (index / 8) * Math.PI * 2;
    return heightAt(x + Math.sin(angle) * radius, z + Math.cos(angle) * radius);
  });
  return { x, y: Math.max(heightAt(x, z), ...around) + 0.02, z };
}
