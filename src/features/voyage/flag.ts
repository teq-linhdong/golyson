/** Cờ đỏ sao vàng gắn trên cột của tàu. */

import { BoxGeometry, ExtrudeGeometry, type Object3D, Shape } from 'three';

import type { AddMesh } from './scene';

function star(radius: number) {
  const shape = new Shape();
  for (let index = 0; index < 10; index++) {
    const angle = Math.PI / 2 + (index * Math.PI) / 5;
    const length = index % 2 ? radius * 0.4 : radius;
    const [x, y] = [Math.cos(angle) * length, Math.sin(angle) * length];
    if (index) shape.lineTo(x, y);
    else shape.moveTo(x, y);
  }
  return new ExtrudeGeometry(shape, { depth: 0.01, bevelEnabled: false });
}

/** Ngôi sao vàng dán lên một mặt đỏ, nhô về phía +z (hoặc -z khi `side` là -1). */
export function addStar(
  mesh: AddMesh,
  parent: Object3D,
  radius: number,
  x: number,
  y: number,
  z: number,
  side: 1 | -1,
) {
  mesh(parent, star(radius), 'sun', x, y, side > 0 ? z : z - 0.01);
}

/** Lá cờ rộng `width`, tỉ lệ 3:2, sao ở cả hai mặt; (x, y, z) là tâm lá cờ. */
export function addFlag(
  mesh: AddMesh,
  parent: Object3D,
  width: number,
  x: number,
  y: number,
  z: number,
) {
  const height = (width * 2) / 3;
  mesh(parent, new BoxGeometry(width, height, 0.02), 'roof', x, y, z);
  addStar(mesh, parent, height * 0.3, x, y, z + 0.012, 1);
  addStar(mesh, parent, height * 0.3, x, y, z - 0.012, -1);
}
