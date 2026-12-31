/** Viền bọt sóng dọc mép nước của bãi cát: mờ dần về hai phía và dập dềnh nhẹ. */

import {
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  MeshBasicMaterial,
} from 'three';

import type { BeachPoint } from './beach-layout';

/** Mặt cắt dải bọt: vị trí theo bề rộng bãi, độ cao và độ đục. Đậm nhất ở chỗ cát gặp nước. */
const PROFILE = [
  { out: 0.64, y: 0.13, alpha: 0 },
  { out: 0.72, y: 0.1, alpha: 0.65 },
  { out: 0.85, y: 0.07, alpha: 0 },
];

export function createSurf(points: BeachPoint[], color: string) {
  const positions: number[] = [];
  const colors: number[] = [];
  const tint = new Color(color);
  // Bãi hẹp dần thì bọt cũng nhạt dần, chỗ không có bãi thì không có bọt.
  const strength = ({ shore, edge }: BeachPoint) =>
    Math.min(1, Math.hypot(edge[0] - shore[0], edge[1] - shore[1]) / 1.5);

  function vertex(point: BeachPoint, ring: number) {
    const { out, y, alpha } = PROFILE[ring]!;
    const { shore, edge } = point;
    positions.push(shore[0] + (edge[0] - shore[0]) * out, y, shore[1] + (edge[1] - shore[1]) * out);
    colors.push(tint.r, tint.g, tint.b, alpha * strength(point));
  }
  points.forEach((from, index) => {
    const to = points[(index + 1) % points.length]!;
    if (!strength(from) && !strength(to)) return;
    for (let ring = 1; ring < PROFILE.length; ring++) {
      vertex(from, ring - 1);
      vertex(from, ring);
      vertex(to, ring);
      vertex(from, ring - 1);
      vertex(to, ring);
      vertex(to, ring - 1);
    }
  });

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 4));
  // Chiều đỉnh đổi theo chiều đường bờ nên vẽ cả hai mặt.
  const material = new MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    forceSinglePass: true,
  });
  const surf = new Mesh(geometry, material);

  /** Sóng liếm lên rồi rút xuống theo thời gian. */
  function update(time: number) {
    const swell = Math.sin(time * 1.4);
    surf.position.y = swell * 0.05;
    material.opacity = 0.75 + swell * 0.2;
  }

  return { surf, update, dispose: () => material.dispose() };
}
