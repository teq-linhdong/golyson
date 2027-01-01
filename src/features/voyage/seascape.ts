/**
 * Những thứ tạo cảm giác xa gần: vòm trời nhạt dần về chân trời, tàu cá rải rác và mây ở
 * nhiều khoảng cách.
 */

import {
  BackSide,
  Color,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshBasicMaterial,
  SphereGeometry,
} from 'three';

import { addFishingBoat, addLargeFishingBoat } from './fishing-boat';
import type { AddMesh, SceneColors } from './scene';
import { SHIP_SCALE } from './ship-scale';

/** Vòm trời đi theo máy quay; chân trời cùng màu sương để biển xa tan vào trời. */
export function createSky(colors: SceneColors) {
  const radius = 600;
  const geometry = new SphereGeometry(radius, 24, 24);
  const horizon = new Color(colors.sky);
  const zenith = new Color(colors.zenith);
  const mixed = new Color();
  const points = geometry.attributes.position!;
  const tints = Array.from({ length: points.count }, (_, index) => {
    const up = Math.min(1, Math.max(0, points.getY(index) / radius / 0.3));
    return mixed.lerpColors(horizon, zenith, up).toArray();
  });
  geometry.setAttribute('color', new Float32BufferAttribute(tints.flat(), 3));
  const material = new MeshBasicMaterial({ vertexColors: true, side: BackSide, fog: false });
  return { sky: new Mesh(geometry, material), dispose: () => material.dispose() };
}

const clouds = [
  [-20, 18, -90, 2.6],
  [15, 26, -130, 3.6],
  [48, 15, -75, 1.8],
  [80, 30, -160, 4.5],
  [120, 17, -95, 2.4],
  [165, 24, -120, 3.2],
  [190, 14, -40, 2],
  [185, 28, 40, 4],
  [60, 34, -190, 6],
] as const;

export function createClouds(colors: SceneColors) {
  const group = new Group();
  // Mây không nhận ánh sáng, để mặt dưới không ám màu cát.
  const material = new MeshBasicMaterial({ color: colors.white });
  for (const [x, y, z, size] of clouds) {
    for (const [dx, scale] of [
      [-1.1, 0.7],
      [0, 1],
      [1.2, 0.75],
    ] as const) {
      const puff = new Mesh(new IcosahedronGeometry(size * scale, 1), material);
      puff.position.set(x + dx * size, y, z);
      puff.scale.y = 0.5;
      group.add(puff);
    }
  }
  return { clouds: group, dispose: () => material.dispose() };
}

export function createFishingBoats(mesh: AddMesh) {
  const boats = new Group();

  // Tàu cá ngoài khơi.
  for (const [x, z, turn, livery] of [
    [2, 15, -0.6, 'teal'],
    [8, -34, 2.6, 'blue'],
    [40, -40, -2.2, 'teal'],
    [30, -18, 0.9, 'blue'],
    [52, 14, 2.9, 'blue'],
    [52, -54, -0.4, 'red'],
    [66, 20, 1.8, 'teal'],
    [86, 30, -1.4, 'blue'],
  ] as const) {
    addFishingBoat(mesh, boats, x, z, turn, SHIP_SCALE, livery);
  }

  // Vài tàu xa bờ cỡ lớn.
  for (const [x, z, turn] of [
    [-12, -22, 0.4],
    [22, -23, 1.1],
    [27, 17, 0.2],
  ] as const) {
    addLargeFishingBoat(mesh, boats, x, z, turn, SHIP_SCALE);
  }

  return boats;
}
