/** Mặt bãi cát, dựng từ mặt bằng ở `beach-layout.ts`. */

import { BufferGeometry, Float32BufferAttribute, Vector3 } from 'three';

import type { BeachPoint } from './beach-layout';

/** Mặt cắt từ mép đất ra biển: vị trí theo bề rộng và độ cao giữa `bottom` (0) và `top` (1). */
const PROFILE = Array.from({ length: 7 }, (_, ring) => {
  const out = ring / 6;
  // Đường cong chữ S: thoải ở cả mép đất lẫn mép ngập nước.
  return { out, height: 1 - out * out * (3 - 2 * out) };
});

/** Cát thoải dần từ `top` ở mép đất xuống `bottom` dưới mặt nước. */
export function beachGeometry(points: BeachPoint[], top: number, bottom: number) {
  const positions: number[] = [];
  function triangle(a: Vector3, b: Vector3, c: Vector3) {
    const normal = b.clone().sub(a).cross(c.clone().sub(a));
    // Vật liệu chỉ vẽ một mặt: xếp đỉnh sao cho mặt nhìn thấy quay lên trên.
    for (const point of normal.y < 0 ? [a, c, b] : [a, b, c]) {
      positions.push(point.x, point.y, point.z);
    }
  }
  const section = ({ shore, edge }: BeachPoint) =>
    PROFILE.map(
      ({ out, height }) =>
        new Vector3(
          shore[0] + (edge[0] - shore[0]) * out,
          bottom + (top - bottom) * height,
          shore[1] + (edge[1] - shore[1]) * out,
        ),
    );
  points.forEach((point, index) => {
    const [from, to] = [section(point), section(points[(index + 1) % points.length]!)];
    for (let ring = 1; ring < PROFILE.length; ring++) {
      triangle(from[ring - 1]!, from[ring]!, to[ring]!);
      triangle(from[ring - 1]!, to[ring]!, to[ring - 1]!);
    }
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
}
