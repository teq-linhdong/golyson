import {
  BoxGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  IcosahedronGeometry,
  Shape,
  SphereGeometry,
} from 'three';

import { addFishingBoat } from './fishing-boat';
import { muCu, reclaimed, seawalls } from './harbor-layout';
import type { AddMesh } from './scene';

/** Khối đất phẳng theo đường viền (x, z). */
function slab(outline: [number, number][]) {
  const shape = new Shape();
  outline.forEach(([x, z], index) => (index ? shape.lineTo(x, -z) : shape.moveTo(x, -z)));
  return new ExtrudeGeometry(shape, { depth: 0.9, bevelEnabled: false })
    .rotateX(-Math.PI / 2)
    .translate(0, -0.35, 0);
}

/** Âu neo đậu An Hải có kè ba cánh, và Hòn Mù Cu với bãi đá đen, hải đăng. */
export function createHarbor(mesh: AddMesh) {
  const harbor = new Group();

  // Kè: mặt đường bê tông, chân kè đá.
  const boulder = new IcosahedronGeometry(0.22, 0);
  for (const wall of seawalls) {
    for (let index = 1; index < wall.length; index++) {
      const [ax, az] = wall[index - 1]!;
      const [bx, bz] = wall[index]!;
      const length = Math.hypot(bx - ax, bz - az);
      const turn = -Math.atan2(bz - az, bx - ax);
      const [x, z] = [(ax + bx) / 2, (az + bz) / 2];
      mesh(harbor, new BoxGeometry(length, 0.8, 0.5), 'concrete', x, 0.2, z).rotation.y = turn;
      mesh(harbor, new BoxGeometry(length, 0.06, 0.3), 'sand', x, 0.63, z).rotation.y = turn;
      for (let step = 0.25; step < length; step += 0.45) {
        const t = step / length;
        // Đá xếp ở mặt ngoài của kè.
        const out = 0.36;
        mesh(
          harbor,
          boulder,
          'rock',
          ax + (bx - ax) * t + ((bz - az) / length) * out,
          0.05,
          az + (bz - az) * t - ((bx - ax) / length) * out,
        ).rotation.set(step, step * 2, 0);
      }
    }
  }

  mesh(harbor, slab(reclaimed), 'sand');
  mesh(harbor, slab(muCu.shore), 'sand');

  // Bãi đá đen quanh Hòn Mù Cu.
  const { x, z } = muCu.lighthouse;
  for (let index = 0; index < 30; index++) {
    const angle = index * 2.4;
    const reach = 1.8 + (index % 5) * 0.22;
    mesh(
      harbor,
      boulder,
      'glass',
      x - 0.3 + Math.cos(angle) * reach,
      0.1,
      z + Math.sin(angle) * reach * 0.85,
    ).rotation.set(index, index * 3, 0);
  }
  for (const [dx, dz] of [
    [-1.2, 0.4],
    [-0.6, -0.9],
    [0.5, 1],
  ] as const) {
    mesh(harbor, new IcosahedronGeometry(0.35, 0), 'grass', x + dx, 0.65, z + dz).scale.y = 0.5;
  }

  // Hải đăng thân sọc trắng đỏ. Tháp là nhóm riêng, gốc ở chân tháp, để cảnh chỉnh cho đứng thẳng.
  mesh(harbor, new CylinderGeometry(0.55, 0.65, 0.4, 8), 'concrete', x, 0.75, z);
  const lighthouse = new Group();
  lighthouse.position.set(x, 0.95, z);
  for (let band = 0; band < 5; band++) {
    mesh(
      lighthouse,
      new CylinderGeometry(0.25 - band * 0.015, 0.265 - band * 0.015, 0.4, 10),
      band % 2 ? 'roof' : 'white',
      0,
      0.2 + band * 0.4,
    );
  }
  mesh(lighthouse, new CylinderGeometry(0.31, 0.31, 0.07, 10), 'concrete', 0, 2.03);
  mesh(lighthouse, new CylinderGeometry(0.17, 0.17, 0.25, 8), 'white', 0, 2.19);
  mesh(lighthouse, new SphereGeometry(0.17, 8, 5), 'concrete', 0, 2.32);

  // Tàu cá neo san sát trong âu; vẽ thu nhỏ so với tàu ngoài khơi cho vừa vũng.
  for (let row = 0; row < 4; row++) {
    for (let column = 0; column < 6; column++) {
      const seed = row * 6 + column;
      addFishingBoat(
        mesh,
        harbor,
        68.2 + column * 1.45 + (seed % 3) * 0.15,
        -23.9 + row * 1.35 + (seed % 2) * 0.2,
        Math.sin(seed * 2.7) * 0.5,
        0.36,
        seed % 7 === 3 ? 'teal' : 'blue',
      );
    }
  }

  return { harbor, lighthouse };
}
