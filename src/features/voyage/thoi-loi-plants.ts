/**
 * Cây trồng quanh Thới Lới theo mô tả của chủ dự án: phi lao, bàng vuông chắn gió dọc đường lên đỉnh
 * và quanh cột cờ, rặng dừa ven làng dưới chân núi. Vị trí và cỡ ước lượng.
 */

import { ConeGeometry, CylinderGeometry, Group, IcosahedronGeometry } from 'three';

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

/** Rặng dừa dọc bờ nam dưới chân núi; toạ độ theo đảo, `ground` là mặt đất. */
export function createCoconutPalms(mesh: AddMesh, ground: number) {
  const group = new Group();
  // Bám theo đường bờ, lùi vào đất liền một đoạn.
  const shore = [
    [42, -7.6],
    [46, -9.4],
    [52, -11.8],
    [60, -13.4],
  ] as const;
  for (let part = 1; part < shore.length; part++) {
    const [from, to] = [shore[part - 1]!, shore[part]!];
    for (let step = 0; step < 6; step++) {
      const mix = step / 6;
      const x = from[0] + (to[0] - from[0]) * mix + noise(part, step) * 0.6;
      const z = from[1] + (to[1] - from[1]) * mix - noise(step, part) * 0.6;
      const height = 0.9 + noise(x, z) * 0.4;
      mesh(group, new CylinderGeometry(0.04, 0.07, height, 5), 'wood', x, ground + height / 2, z);
      for (let leaf = 0; leaf < 5; leaf++) {
        const frond = new ConeGeometry(0.09, 0.55, 4)
          .rotateZ(-Math.PI * 0.6)
          .translate(0.25, -0.03, 0)
          .rotateY((leaf / 5) * Math.PI * 2 + noise(step, leaf));
        mesh(group, frond, 'grass', x, ground + height, z);
      }
    }
  }
  return group;
}
