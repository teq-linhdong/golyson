/**
 * Đảo Bé dựng theo ảnh chụp do chủ dự án cung cấp: bờ đá đen phía bắc, bãi cát trắng dọc bờ nam và ở mũi tây, ruộng
 * chia ô, rừng ở phía đông bắc, xóm nhà tông xanh và cầu tàu ở phía tây nam (`dao-be-pier.ts`).
 */

import {
  BoxGeometry,
  type BufferGeometry,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  type Material,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  Shape,
} from 'three';

import { smoothBeachGeometry } from './beach';
import { daoBePalms } from './coconut-layout';
import { createCoconutPalms } from './coconut-palm';
import { createDaoBePier } from './dao-be-pier';
import {
  daoBeBeach,
  daoBeCliff,
  daoBeCoast,
  daoBeSpots,
  FIRST_SANDY_EDGE,
  daoBePier,
} from './dao-be-layout';
import { isInPolygon, noise } from './geometry';
import { BLUE_VILLAGE, createHouses } from './houses';
import type { AddMesh, SceneColors } from './scene';

const GROUND = 0.9;

/** Khối đất theo đa giác `outline`, thu vào tâm theo `scale`. */
function landmass(outline: [number, number][], scale: number, bottom: number, top: number) {
  const shape = new Shape();
  outline.forEach(([x, z], index) => {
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
  mesh(daoBe, landmass(daoBeCliff, 1, -0.6, GROUND - 0.3), 'glass');
  mesh(daoBe, landmass(daoBeCoast, 0.93, -0.3, GROUND), 'field');

  // Bãi cát trắng thoải ở bờ nam, phủ lên vách đá.
  // Vật liệu riêng, không đổ bóng phẳng theo mặt tam giác, để cát không hiện thành bậc.
  const sand = material('shell').clone();
  if (sand instanceof MeshLambertMaterial) sand.flatShading = false;
  sand.side = DoubleSide;
  const southShore = daoBeBeach().filter(({ shore, edge }) => shore[0] !== edge[0]);
  daoBe.add(new Mesh(smoothBeachGeometry(southShore, GROUND - 0.02, -0.25), sand));

  // Mỏm đá lô nhô ngoài mép nước.
  const rock = new IcosahedronGeometry(1, 0);
  const rocks: Matrix4[] = [];
  daoBeCoast.forEach(([ax, az], index) => {
    if (index >= FIRST_SANDY_EDGE) return; // bờ nam là bãi cát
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
  const homes: { x: number; z: number }[] = [];
  const { muralVillage } = daoBeSpots;
  for (let column = 0; column < 8; column++) {
    for (let row = 0; row < 4; row++) {
      const x = muralVillage.x - 3.4 + column * 0.98 + (noise(row, column) - 0.5) * 0.2;
      const z = muralVillage.z - 1.9 + row * 0.85;
      if (isInland(x, z, 0.88) && noise(x, z) >= 0.15) homes.push({ x, z });
    }
  }
  const village = createHouses(homes, GROUND, BLUE_VILLAGE, material);
  daoBe.add(village.group);
  instanced.push(...village.meshes);
  // Vài mảng tường vẽ tranh.
  (['shallow', 'sun', 'orange', 'shallow'] as const).forEach((color, index) => {
    mesh(
      daoBe,
      new BoxGeometry(0.5, 0.3, 0.05),
      color,
      muralVillage.x - 2.3 + index * 0.75,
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

  daoBe.add(createDaoBePier(mesh));

  // Dải cây bụi sau bãi cát bờ nam, chừa xóm và lối ra cầu tàu.
  const bushes: Record<'grass' | 'forest', Matrix4[]> = { grass: [], forest: [] };
  daoBeCliff.forEach(([ax, az], index) => {
    if (index < FIRST_SANDY_EDGE) return;
    const [bx, bz] = daoBeCliff[(index + 1) % daoBeCliff.length]!;
    const count = Math.round(Math.hypot(bx - ax, bz - az) / 0.3);
    for (let step = 0; step < count; step++) {
      const inward = 0.95 - noise(index, step) * 0.09;
      const x = (ax + ((bx - ax) * step) / count) * inward;
      const z = (az + ((bz - az) * step) / count) * inward;
      const isVillage = x > -8.2 && x < -0.4 && z < 5.6;
      if (Math.abs(x - daoBePier.x) < 0.65 || isVillage) continue;
      const size = 0.16 + noise(step, index) * 0.2;
      bushes[step % 3 ? 'grass' : 'forest'].push(
        at(x, GROUND + size * 0.4, z, size, size * 0.8, size),
      );
    }
  });
  const bush = new IcosahedronGeometry(1, 0);
  many(bush, 'grass', bushes.grass);
  many(bush, 'forest', bushes.forest);

  // Mũi đá đen phủ cây ở đầu đông bãi cát, vài mỏm nhỏ lấn ra biển.
  for (const [x, z, size, height] of [
    [9.3, 2.5, 1.15, 1.5],
    [10.2, 2.2, 0.8, 1.9],
    [8.7, 3.5, 0.8, 1.1],
    [11.2, 2.8, 0.5, 0.8],
    [12, 3.2, 0.3, 0.6],
  ] as const) {
    mesh(daoBe, new IcosahedronGeometry(size, 0), 'rock', x, size * height * 0.4, z).scale.y =
      height;
  }
  for (const [x, z, size] of [
    [9.1, 2.6, 0.75],
    [9.9, 2.2, 0.45],
    [8.5, 3.3, 0.5],
  ] as const) {
    mesh(daoBe, new IcosahedronGeometry(size, 0), 'forest', x, 1.9, z).scale.y = 0.55;
  }

  // Đá ngầm nhô lên trong vùng nước nông.
  for (const [x, z, size] of [
    [-7.4, 8.4, 0.28],
    [-8.1, 7.6, 0.2],
    [-6.7, 9, 0.16],
    [4.6, 9.2, 0.22],
    [5.4, 8.7, 0.14],
  ] as const) {
    mesh(daoBe, new IcosahedronGeometry(size, 0), 'rock', x, 0.08, z).scale.y = 0.6;
  }

  function dispose() {
    instanced.forEach((item) => item.dispose());
    sand.dispose();
  }

  return { daoBe, dispose };
}
