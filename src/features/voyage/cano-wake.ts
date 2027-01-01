/**
 * Bọt nước của ca nô: dùng lại bọt của tàu cao tốc, thu cho vừa thân ca nô. Mảng bọt quanh thân đi
 * theo vị trí và hướng mũi nhưng không ngóc theo ca nô, để phần sau đuôi không chìm dưới sóng.
 */

import { type CatmullRomCurve3, Group, type Object3D } from 'three';

import { createShipWake } from './ship-wake';

/** Cỡ hạt bọt và dải bọt sau đuôi so với của tàu chưa thu nhỏ. */
const SCALE = 0.42;
/**
 * Co mảng bọt quanh thân theo đơn vị dựng ca nô: ca nô ngắn hơn tàu nhiều, bề ngang gần bằng,
 * còn nước thì tung cao hơn hẳn.
 */
const STRETCH = { x: 0.52, y: 1.7, z: 1 };

export function createCanoWake(color: string, cano: Object3D) {
  const { spray, trail, update, dispose } = createShipWake(color, SCALE);
  spray.scale.set(STRETCH.x, STRETCH.y, STRETCH.z).multiply(cano.scale);
  const around = new Group();
  around.add(spray);

  /** `lift` là độ nhích lên của ca nô lúc lướt, trừ đi để bọt vẫn nằm sát mặt nước. */
  function follow(
    curve: CatmullRomCurve3,
    movement: { distance: number; speed: number },
    time: number,
    waveHeight: (x: number, z: number, time: number) => number,
    lift: number,
  ) {
    around.position.copy(cano.position);
    around.position.y -= movement.speed * lift;
    around.rotation.y = cano.rotation.y;
    update(curve, movement, time, waveHeight);
  }

  return { around, trail, follow, dispose };
}
