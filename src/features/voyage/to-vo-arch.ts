/** Cổng Tò Vò: vòm đá bazan sát mép biển phía tây bắc Đảo Lớn. Hình và cỡ ước lượng theo ảnh. */

import { DodecahedronGeometry, ExtrudeGeometry, Group, Shape } from 'three';

import { isInPolygon, noise } from './geometry';
import type { AddMesh, SceneColors } from './scene';

/** Tâm vòm (toạ độ đảo) và hướng nhịp vòm: từ bờ đâm ra biển phía tây bắc. */
export const toVo = { x: -5.8, z: -38.7, turn: 2.58, size: 0.6, top: 1.1 };

/** Đường viền vòm nhìn chính diện: u dọc nhịp (âm là phía bờ), v là độ cao. */
const outline: [number, number][] = [
  [-3, -0.4],
  [-3.05, 1.3],
  [-2.65, 1.95],
  [-2.1, 2.2],
  [-1.45, 2.0],
  [-0.7, 1.95],
  [0.1, 1.72],
  [0.9, 1.6],
  [1.45, 1.42],
  [1.95, 1.7],
  [2.55, 1.5],
  [3.0, 0.7],
  [3.05, -0.4],
  [1.55, -0.4],
  [1.35, 0.45],
  [1.3, 1.0],
  [0.85, 1.2],
  [0.45, 1.34],
  [-0.1, 1.28],
  [-0.6, 1.36],
  [-1.0, 1.08],
  [-1.25, 0.55],
  [-1.2, -0.4],
];

/** Khối đá: [u, v, lệch ngang, cỡ, dẹt, màu]. */
const boulders: [number, number, number, number, number, keyof SceneColors][] = [
  // Trụ phía bờ: to, vuông vức.
  [-2.35, 0.5, 0, 0.75, 0.95, 'crag'],
  [-2.7, 1.35, 0.1, 0.6, 0.85, 'rock'],
  [-1.85, 1.35, -0.15, 0.58, 0.8, 'crag'],
  // Trụ phía biển.
  [2.3, 0.4, 0, 0.66, 0.95, 'crag'],
  [2.25, 1.15, 0.1, 0.55, 0.8, 'rock'],
  // Gờ đá lởm chởm trên nhịp.
  [-1.2, 1.85, 0.12, 0.3, 0.6, 'rock'],
  [-0.3, 1.72, -0.12, 0.27, 0.6, 'crag'],
  [0.55, 1.55, 0.1, 0.24, 0.6, 'rock'],
  // Đá rời quanh chân.
  [-3.55, 0.05, 0.55, 0.55, 0.6, 'rock'],
  [-3.9, -0.05, -0.4, 0.4, 0.6, 'crag'],
  [-1.3, -0.05, 0.85, 0.3, 0.55, 'crag'],
  [1.4, -0.05, -0.8, 0.34, 0.55, 'rock'],
  [3.45, 0, 0.35, 0.45, 0.55, 'rock'],
  [3.95, -0.1, -0.3, 0.28, 0.6, 'crag'],
];

export function createToVoArch(mesh: AddMesh) {
  const arch = new Group();
  arch.position.set(toVo.x, 0, toVo.z);
  arch.rotation.y = toVo.turn;
  arch.scale.setScalar(toVo.size);

  const shape = new Shape();
  outline.forEach(([u, v], index) => (index ? shape.lineTo(u, v) : shape.moveTo(u, v)));
  const depth = 0.8;
  mesh(
    arch,
    new ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelSize: 0.08,
      bevelThickness: 0.12,
      bevelSegments: 1,
    }).translate(0, 0, -depth / 2),
    'crag',
  );

  boulders.forEach(([u, v, side, size, flat, color], index) => {
    const rock = mesh(arch, new DodecahedronGeometry(size), color, u, v, side);
    rock.scale.y = flat;
    rock.rotation.set(noise(index, 1) * 3, noise(index, 2) * 3, noise(index, 3) * 0.6);
  });

  // Phủ hai mặt bằng nhiều mảng đá nhỏ, lệch nhau, để mặt vòm sần như đá bazan.
  for (let u = -2.85; u < 3; u += 0.34) {
    for (let v = 0.05; v < 2.1; v += 0.3) {
      for (const side of [-1, 1]) {
        const seed = u * 7 + side;
        const x = u + (noise(seed, v) - 0.5) * 0.2;
        const y = v + (noise(v, seed) - 0.5) * 0.18;
        if (!isInPolygon(outline, x, y)) continue;
        const knob = mesh(
          arch,
          new DodecahedronGeometry(0.15 + noise(seed + 1, v) * 0.13),
          noise(seed, v + 3) > 0.82 ? 'rock' : 'crag',
          x,
          y,
          side * 0.46,
        );
        knob.scale.set(1.2, 0.75, 0.55);
        knob.rotation.set(noise(seed, v + 1) * 3, noise(seed, v + 2) * 0.5, noise(seed, v) * 0.6);
      }
    }
  }

  return arch;
}
