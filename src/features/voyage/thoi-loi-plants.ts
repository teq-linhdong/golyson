/**
 * Cây trồng quanh Thới Lới theo mô tả của chủ dự án: phi lao, bàng vuông chắn gió dọc đường lên đỉnh
 * và quanh cột cờ. Vị trí và cỡ ước lượng.
 */

import { ConeGeometry, Group, IcosahedronGeometry } from 'three';

import { noise } from './geometry';
import type { AddMesh } from './scene';
import { flagpole, flagpoleSpot, heightAt, type Point } from './thoi-loi-layout';

/** Phi lao (dáng nhọn) xen bàng vuông (tán tròn) tại các điểm cho trước và quanh sân cột cờ. */
export function createWindbreak(mesh: AddMesh, roadside: Point[]) {
  const group = new Group();
  const yard = flagpoleSpot();
  // Quanh sân chỉ trồng phía sau, chừa mặt trước.
  const ring = Array.from({ length: 9 }, (_, index) => {
    const angle = Math.PI * (0.2 + index * 0.13);
    const reach = flagpole.radius + 0.16;
    const [x, z] = [yard.x + Math.sin(angle) * reach, yard.z + Math.cos(angle) * reach];
    return { x, y: heightAt(x, z), z };
  });
  [...roadside, ...ring].forEach(({ x, y, z }, index) => {
    const size = 0.8 + noise(index, 4) * 0.4;
    if (index % 3) {
      mesh(group, new ConeGeometry(0.09 * size, 0.36 * size, 5), 'forest', x, y + 0.18 * size, z);
    } else {
      mesh(group, new IcosahedronGeometry(0.13 * size, 0), 'teal', x, y + 0.14 * size, z);
    }
  });
  return group;
}
