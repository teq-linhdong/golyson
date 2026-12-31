/**
 * Hòn đá mồ côi (còn gọi là hòn đá con trâu) trên vành núi Thới Lới: một khối đá lớn chìa đầu, kê
 * trên vài tảng nhỏ, lưng có cây bụi. Toạ độ theo Google Maps; cao khoảng 5 m là ước lượng theo
 * người đứng cạnh trong ảnh chủ dự án gửi. Dựng theo mét rồi thu cùng tỉ lệ độ cao với núi.
 */

import { DodecahedronGeometry, Group } from 'three';

import { noise } from './geometry';
import type { AddMesh, SceneColors } from './scene';
import { geo, heightAt, RISE } from './thoi-loi-layout';

const [x, z] = geo(15.3826707, 109.1322248);

/** Đặt ngang điểm cao nhất quanh chân, để lưới mặt núi không lấn lên đá. */
const around = [-0.4, 0, 0.4];
const y = Math.max(...around.flatMap((dx) => around.map((dz) => heightAt(x + dx, z + dz))));

export const orphanRock = { x, y, z, height: 5 * RISE };

/** Khối đá sần: đỉnh đa diện bị đẩy ra vào theo nhiễu, cùng vị trí thì cùng độ đẩy nên không hở. */
function boulder(seed: number) {
  const geometry = new DodecahedronGeometry(1, 1);
  const points = geometry.getAttribute('position');
  for (let index = 0; index < points.count; index++) {
    const [px, py, pz] = [points.getX(index), points.getY(index), points.getZ(index)];
    const push = 0.8 + noise(Math.round(px * 7) + seed, Math.round((py + pz * 3) * 7)) * 0.4;
    points.setXYZ(index, px * push, py * push, pz * push);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function createOrphanRock(mesh: AddMesh) {
  const group = new Group();
  const part = (
    color: keyof SceneColors,
    seed: number,
    size: [number, number, number],
    at: [number, number, number],
  ) => {
    const piece = mesh(group, boulder(seed), color, ...at);
    piece.scale.set(...size);
    return piece;
  };

  // Nền đất đỏ, hai tảng kê, rồi khối đá chính nghiêng đầu về phía tây.
  part('soil', 1, [4, 0.6, 3.2], [0, 0, 0]);
  part('crag', 2, [1.7, 1, 1.5], [-0.4, 0.7, 0.4]);
  part('rock', 3, [1.1, 0.8, 1.1], [1.3, 0.6, -0.3]);
  part('rock', 4, [2.1, 1.9, 1.7], [0, 3, 0]).rotation.z = 0.22;
  part('rock', 5, [1.1, 0.8, 1.1], [-1.4, 4.2, 0]);
  // Cây bụi phủ lưng phía đông và quanh chân.
  part('forest', 6, [0.6, 1.8, 1.3], [1.8, 3.1, 0]);
  part('grass', 7, [1.2, 0.7, 1], [2.4, 0.6, 0.8]);
  part('scrub', 8, [0.9, 0.5, 0.9], [-2.3, 0.5, -0.9]);

  group.scale.setScalar(RISE);
  group.position.set(x, y, z);
  return group;
}
