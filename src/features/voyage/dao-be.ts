/**
 * Đảo Bé dựng theo ảnh chụp do chủ dự án cung cấp: bờ đá đen, bãi cát trắng ở mũi tây, ruộng
 * chia ô, rừng ở phía đông bắc, xóm nhà tông xanh và bến cano ở phía tây nam.
 */

import {
  BoxGeometry,
  type BufferGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  type Material,
  Matrix4,
  Shape,
} from 'three';

import { daoBePalms } from './coconut-layout';
import { createCoconutPalms } from './coconut-palm';
import { daoBeCoast, daoBeSpots } from './dao-be-layout';
import { isInPolygon, noise } from './geometry';
import type { AddMesh, SceneColors } from './scene';

const GROUND = 0.9;

/** Khối đất theo đường bờ, thu vào tâm theo `scale`. */
function landmass(scale: number, bottom: number, top: number) {
  const shape = new Shape();
  daoBeCoast.forEach(([x, z], index) => {
    if (index) shape.lineTo(x * scale, -z * scale);
    else shape.moveTo(x * scale, -z * scale);
  });
  return new ExtrudeGeometry(shape, { depth: top - bottom, bevelEnabled: false })
    .rotateX(-Math.PI / 2)
    .translate(0, bottom, 0);
}

const isInland = (x: number, z: number, shrink: number) =>
  isInPolygon(daoBeCoast, x / shrink, z / shrink);

export function createDaoBe(mesh: AddMesh, material: (color: keyof SceneColors) => Material) {
  const daoBe = new Group();
  const instanced: InstancedMesh[] = [];

  function many(geometry: BufferGeometry, color: keyof SceneColors, places: Matrix4[]) {
    const item = new InstancedMesh(geometry, material(color), places.length);
    places.forEach((place, index) => item.setMatrixAt(index, place));
    daoBe.add(item);
    instanced.push(item);
  }
  const at = (x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) =>
    new Matrix4().makeScale(sx, sy, sz).setPosition(x, y, z);

  // Vách đá đen quanh đảo, mặt đất phía trên.
  mesh(daoBe, landmass(1, -0.6, GROUND - 0.3), 'glass');
  mesh(daoBe, landmass(0.93, -0.3, GROUND), 'field');

  // Mỏm đá lô nhô ngoài mép nước.
  const rock = new IcosahedronGeometry(1, 0);
  const rocks: Matrix4[] = [];
  daoBeCoast.forEach(([ax, az], index) => {
    const [bx, bz] = daoBeCoast[(index + 1) % daoBeCoast.length]!;
    for (let step = 0; step < 5; step++) {
      const out = 1.02 + noise(index, step) * 0.08;
      const x = (ax + ((bx - ax) * step) / 5) * out;
      const z = (az + ((bz - az) * step) / 5) * out;
      const size = 0.18 + noise(step, index) * 0.35;
      rocks.push(at(x, 0.1, z, size, size * 0.7, size));
    }
  });
  many(rock, 'glass', rocks);

  // Bãi cát trắng ở mũi tây và Bãi Ngang.
  for (const [x, z, width, depth, turn] of [
    [-10.2, 1.8, 1.1, 3.4, 0.35],
    [daoBeSpots.baiNgang.x, daoBeSpots.baiNgang.z - 0.4, 3, 0.9, -0.2],
  ] as const) {
    mesh(daoBe, new BoxGeometry(width, 0.12, depth), 'white', x, GROUND - 0.02, z).rotation.y =
      turn;
  }

  // Ruộng chia ô ở giữa và phía tây, rừng ở phía đông bắc.
  const isForest = (x: number, z: number) => x - z * 0.9 > 5;
  const plots: Record<'straw' | 'sand' | 'grass', Matrix4[]> = { straw: [], sand: [], grass: [] };
  const tones = ['straw', 'sand', 'straw', 'grass', 'sand'] as const;
  const trees: Matrix4[] = [];
  for (let x = -10; x < 10; x += 1.15) {
    for (let z = -6; z < 6; z += 0.95) {
      if (!isInland(x, z, 0.85)) continue;
      if (isForest(x, z)) continue;
      plots[tones[Math.floor(noise(x, z) * tones.length)]!].push(at(x, GROUND + 0.03, z));
    }
  }
  const plot = new BoxGeometry(0.98, 0.07, 0.78);
  for (const [color, places] of Object.entries(plots)) {
    many(plot, color as keyof typeof plots, places);
  }
  for (let x = -10; x < 10; x += 0.6) {
    for (let z = -6.2; z < 6; z += 0.6) {
      const px = x + (noise(x, z) - 0.5) * 0.4;
      const pz = z + (noise(z, x) - 0.5) * 0.4;
      // Rừng dày ở phía đông bắc; nơi khác chỉ lác đác cây. Dải ven bờ chừa cho hàng dừa.
      if (!isInland(px, pz, 0.78) || (!isForest(px, pz) && noise(px, pz) < 0.93)) continue;
      const size = 0.22 + noise(pz, px) * 0.2;
      trees.push(at(px, GROUND + size * 0.8, pz, size, size, size));
    }
  }
  many(new IcosahedronGeometry(1, 0), 'forest', trees);

  // Đường bê tông chạy vòng quanh đảo.
  daoBeCoast.forEach(([ax, az], index) => {
    const [bx, bz] = daoBeCoast[(index + 1) % daoBeCoast.length]!;
    const length = Math.hypot(bx - ax, bz - az) * 0.87;
    mesh(
      daoBe,
      new BoxGeometry(length + 0.15, 0.06, 0.22),
      'concrete',
      ((ax + bx) / 2) * 0.87,
      GROUND + 0.08,
      ((az + bz) / 2) * 0.87,
    ).rotation.y = -Math.atan2(bz - az, bx - ax);
  });

  // Xóm nhà tông xanh quanh làng bích hoạ, gần bến.
  const walls: Matrix4[] = [];
  const roofs: Record<'hull' | 'white' | 'tile', Matrix4[]> = { hull: [], white: [], tile: [] };
  const roofTones = ['hull', 'hull', 'white', 'hull', 'tile'] as const;
  const { muralVillage } = daoBeSpots;
  for (let column = 0; column < 9; column++) {
    for (let row = 0; row < 4; row++) {
      const x = muralVillage.x - 3.4 + column * 0.85 + (noise(row, column) - 0.5) * 0.3;
      const z = muralVillage.z - 1.8 + row * 0.8;
      if (!isInland(x, z, 0.88) || noise(x, z) < 0.15) continue;
      walls.push(at(x, GROUND + 0.25, z, 0.55, 0.45, 0.45));
      roofs[roofTones[(column * 3 + row) % roofTones.length]!].push(
        at(x, GROUND + 0.55, z, 0.65, 0.16, 0.55),
      );
    }
  }
  const unit = new BoxGeometry(1, 1, 1);
  many(unit, 'white', walls);
  for (const [color, places] of Object.entries(roofs)) {
    many(unit, color as keyof typeof roofs, places);
  }
  // Vài mảng tường vẽ tranh.
  (['shallow', 'sun', 'orange', 'shallow'] as const).forEach((color, index) => {
    mesh(
      daoBe,
      new BoxGeometry(0.5, 0.3, 0.05),
      color,
      muralVillage.x - 1.5 + index,
      GROUND + 0.25,
      muralVillage.z + 1.45,
    );
  });

  // Hàng dừa ven bãi; mép đảo thấp hơn mặt đất 0,3.
  daoBe.add(createCoconutPalms(mesh, daoBePalms(), GROUND, 0.3));

  // Cây phong ba đứng riêng.
  const { phongBa } = daoBeSpots;
  mesh(daoBe, new CylinderGeometry(0.1, 0.18, 0.9, 6), 'wood', phongBa.x, GROUND + 0.45, phongBa.z);
  mesh(
    daoBe,
    new IcosahedronGeometry(0.7, 0),
    'grass',
    phongBa.x,
    GROUND + 1.2,
    phongBa.z,
  ).scale.y = 0.65;

  // Bến cano: cầu dẫn chữ T ở bờ tây nam.
  mesh(daoBe, new BoxGeometry(0.45, 0.25, 3), 'concrete', -3, 0.6, 7.6);
  mesh(daoBe, new BoxGeometry(2, 0.25, 0.5), 'concrete', -3, 0.6, 9.1);
  for (const x of [-3.8, -3, -2.2]) {
    mesh(daoBe, new CylinderGeometry(0.08, 0.08, 1, 5), 'concrete', x, 0.1, 9.1);
  }

  function dispose() {
    instanced.forEach((item) => item.dispose());
  }

  return { daoBe, dispose };
}
