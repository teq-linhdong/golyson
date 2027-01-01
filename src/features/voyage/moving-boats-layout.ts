/**
 * Tàu cá ngoài khơi: chiếc đứng yên và chiếc chạy chậm theo vòng kín. Toạ độ (x, z) của cảnh,
 * vị trí và đường chạy là ước lượng.
 */

import type { Livery } from './fishing-boat';

export const anchoredBoats: [x: number, z: number, turn: number, livery: Livery][] = [
  [30, -18, 0.9, 'blue'],
  [52, 14, 2.9, 'blue'],
  [52, -54, -0.4, 'red'],
  [66, 20, 1.8, 'teal'],
  [86, 30, -1.4, 'blue'],
];

export const anchoredLargeBoats: [x: number, z: number, turn: number][] = [
  [-12, -22, 0.4],
  [22, -23, 1.1],
  [27, 17, 0.2],
];

/** Vòng hình bầu dục: tâm, hai bán trục và góc xuất phát. */
export type Loop = {
  x: number;
  z: number;
  radiusX: number;
  radiusZ: number;
  start: number;
  livery: Livery;
};

export const boatLoops: Loop[] = [
  { x: 4, z: 18, radiusX: 7, radiusZ: 4, start: 0.6, livery: 'teal' },
  { x: 8, z: -34, radiusX: 6, radiusZ: 5, start: 2.6, livery: 'blue' },
  { x: 40, z: -40, radiusX: 7, radiusZ: 5, start: 4.4, livery: 'red' },
];

/** Đơn vị mỗi giây, chậm hơn tàu khách nhiều. */
export const BOAT_SPEED = 0.8;

/**
 * Vị trí và góc quay (mũi hướng +x trước khi quay) sau `time` giây. `back` là quãng lùi dọc đường
 * đã đi, dùng cho vệt nước.
 */
export function boatAt({ x, z, radiusX, radiusZ, start }: Loop, time: number, back = 0) {
  // Đổi quãng đường ra góc theo bán kính trung bình: đủ đều với vòng gần tròn.
  const angle = start + (time * BOAT_SPEED - back) / ((radiusX + radiusZ) / 2);
  const ahead = { x: -radiusX * Math.sin(angle), z: radiusZ * Math.cos(angle) };
  return {
    x: x + radiusX * Math.cos(angle),
    z: z + radiusZ * Math.sin(angle),
    turn: Math.atan2(-ahead.z, ahead.x),
  };
}
