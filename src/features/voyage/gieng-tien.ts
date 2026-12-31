/**
 * Màu mặt đất, rừng và lối mòn của núi Giếng Tiền, theo ảnh chụp từ trên cao do chủ dự án cung cấp:
 * lòng chảo cỏ xen đất đỏ, rừng phủ vành, vách đá nâu phía biển.
 */

import { Matrix4 } from 'three';

import { noise } from './geometry';
import { crater, flankAt, fromCrater } from './gieng-tien-layout';
import type { SceneColors } from './scene';
import { elevationAt, FOOT, heightAt } from './thoi-loi-layout';

/** Đoạn vành lộ vách đá: phía bắc, lệch đông. */
const isCliff = (x: number, z: number) => {
  const { reach, north, east } = fromCrater(x, z);
  return reach > crater.radius - 0.2 && north > 0.65 && east > -0.35;
};

/** Màu một mảnh mặt núi; `steep` và `facing` như ở `thoi-loi.ts`. */
export function giengTienTone(
  x: number,
  z: number,
  steep: number,
  facing: number,
): keyof SceneColors {
  const patch = noise(Math.floor(x / 0.9), Math.floor(z / 0.9));
  if (fromCrater(x, z).reach < crater.radius * 0.68) {
    if (patch < 0.12) return 'soil';
    return patch < 0.24 ? 'field' : 'grass';
  }
  if (isCliff(x, z) && steep > 0.6 && facing < -0.4) return patch < 0.5 ? 'soil' : 'crag';
  // Vách trong sẫm, sườn ngoài xen mảng cỏ để vành miệng hiện rõ.
  const inside = fromCrater(x, z).reach < crater.radius;
  return patch < (inside ? 0.95 : 0.55) ? 'forest' : 'grass';
}

/** Rừng dày trên vành và hai sườn. */
export function giengTienTrees() {
  const places: Matrix4[] = [];
  for (let count = 0; count < 1100; count++) {
    const angle = noise(count, 5) * Math.PI * 2;
    const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
    // Phần lớn cây mọc ở vách trong, sườn ngoài thưa hơn.
    const [from, to] =
      count % 4
        ? [crater.radius * 0.68, crater.radius]
        : [crater.radius, crater.radius + flankAt(cos)];
    const reach = from + noise(7, count) * (to - from);
    const x = crater.x + sin * reach;
    const z = crater.z - cos * reach;
    if (isCliff(x, z) || elevationAt(x, z) <= FOOT) continue;
    const size = 0.09 + noise(count, 9) * 0.08;
    places.push(
      new Matrix4().makeScale(size, size * 1.3, size).setPosition(x, heightAt(x, z) + 0.08, z),
    );
  }
  return places;
}

/** Lối mòn từ đáy chảo men vách tây lên vành (x, z). */
export const giengTienPath: [number, number][] = [
  [crater.x + 0.4, crater.z + 0.6],
  [crater.x - 1.4, crater.z + 0.2],
  [crater.x - 2.7, crater.z + 1],
  [crater.x - 3.1, crater.z + 2.2],
];
