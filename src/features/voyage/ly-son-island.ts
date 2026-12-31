/**
 * Đảo Lý Sơn giản lược theo ảnh chụp từ trên cao do chủ dự án cung cấp: nền đảo thấp viền cát,
 * ruộng tỏi chia ô, thị trấn ven bờ, núi lửa (địa hình theo lưới độ cao) và biển nông bao quanh.
 */

import {
  BoxGeometry,
  type BufferGeometry,
  CircleGeometry,
  ConeGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  type Material,
  Matrix4,
  Shape,
  TorusGeometry,
} from 'three';

import { DAO_BE } from './dao-be-layout';
import { isInPolygon, noise } from './geometry';
import { coast } from './island-coast';
import { basin } from './harbor-layout';
import type { AddMesh, SceneColors } from './scene';
import { createThoiLoi } from './thoi-loi';
import { isOnSlope } from './thoi-loi-layout';
import { createCoconutPalms } from './thoi-loi-plants';

const GROUND = 0.9;

const CENTER = { x: 31, z: -23 };

/** Độ nông của biển quanh đảo, từ 0 (biển sâu) đến 1 (rạn nông). */
export function shallowness(x: number, z: number) {
  // Nước trong ao neo đậu sâu và sẫm hơn rạn xung quanh.
  if (isInPolygon(basin, x, z)) return 0.15;
  const ripple = Math.sin(x * 0.9) * Math.sin(z * 0.7) * 0.05;
  const reef = (cx: number, cz: number, rx: number, rz: number) =>
    (1.22 - Math.hypot((x - cx) / rx, (z - cz) / rz) + ripple) / 0.22;
  return Math.min(
    1,
    Math.max(0, reef(31, -23, 58, 27), reef(80, -22, 12, 10), reef(DAO_BE.x, DAO_BE.z, 17, 12)),
  );
}

/** Khối đất có viền theo đường bờ, thu vào tâm theo `scale`. */
function landmass(scale: number, bottom: number, top: number) {
  const shape = new Shape();
  coast.forEach(([x, z], index) => {
    const px = CENTER.x + (x - CENTER.x) * scale;
    const pz = CENTER.z + (z - CENTER.z) * scale;
    if (index) shape.lineTo(px, -pz);
    else shape.moveTo(px, -pz);
  });
  return new ExtrudeGeometry(shape, { depth: top - bottom, bevelEnabled: false })
    .rotateX(-Math.PI / 2)
    .translate(0, bottom, 0);
}

function isFree(x: number, z: number) {
  if (x > 21 && x < 39 && z > -16) return false; // cảng
  return !isOnSlope(x, z, 0.4);
}

function isInland(x: number, z: number, margin: number) {
  return [
    [x - margin, z],
    [x + margin, z],
    [x, z - margin],
    [x, z + margin],
  ].every(([px, pz]) => isInPolygon(coast, px!, pz!));
}

export function createLySonIsland(mesh: AddMesh, material: (color: keyof SceneColors) => Material) {
  const island = new Group();
  const instanced: InstancedMesh[] = [];

  /** Nhiều khối giống nhau cùng màu, vẽ bằng một lần gọi. */
  function many(geometry: BufferGeometry, color: keyof SceneColors, places: Matrix4[]) {
    const item = new InstancedMesh(geometry, material(color), places.length);
    places.forEach((place, index) => item.setMatrixAt(index, place));
    island.add(item);
    instanced.push(item);
  }
  const at = (x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) =>
    new Matrix4().makeScale(sx, sy, sz).setPosition(x, y, z);

  mesh(island, landmass(1, -0.6, GROUND - 0.12), 'sand');
  mesh(island, landmass(0.93, GROUND - 0.2, GROUND), 'field');

  // Ruộng tỏi, hành chia ô.
  const plots: Record<'grass' | 'straw' | 'soil' | 'sand', Matrix4[]> = {
    grass: [],
    straw: [],
    soil: [],
    sand: [],
  };
  const tones = ['grass', 'straw', 'soil', 'grass', 'sand', 'straw'] as const;
  for (let x = -20; x < 81; x += 1.9) {
    for (let z = -46; z < -2; z += 1.5) {
      const tone = tones[Math.floor(noise(x, z) * tones.length)]!;
      if (isFree(x, z) && isInland(x, z, 1.4)) plots[tone].push(at(x, GROUND + 0.03, z));
    }
  }
  const plot = new BoxGeometry(1.65, 0.08, 1.25);
  for (const [color, places] of Object.entries(plots)) {
    many(plot, color as keyof typeof plots, places);
  }

  // Thị trấn: nhà nhỏ san sát ven bờ, vài nhà cao tầng gần cảng.
  const walls: Matrix4[] = [];
  const roofs: Record<'roof' | 'hull' | 'tile' | 'white', Matrix4[]> = {
    roof: [],
    hull: [],
    tile: [],
    white: [],
  };
  const roofTones = ['roof', 'tile', 'white', 'white', 'hull', 'tile'] as const;
  function addHouses(fromX: number, toX: number, fromZ: number, toZ: number) {
    for (let x = fromX; x < toX; x += 1.15) {
      for (let z = fromZ; z < toZ; z += 1.15) {
        const chance = noise(z, x);
        const px = x + (noise(x, 1) - 0.5) * 0.3 + (noise(x, z) - 0.5) * 0.4;
        if (chance < 0.22 || !isInland(px, z, 0.7)) continue;
        if (isOnSlope(px, z)) continue;
        const height = 0.45 + noise(px, z) * 0.45;
        walls.push(at(px, GROUND + height / 2, z, 0.8, height, 0.7));
        roofs[roofTones[Math.floor(chance * 31) % roofTones.length]!].push(
          at(px, GROUND + height + 0.14, z, 0.9, 1, 0.8),
        );
      }
    }
  }
  addHouses(40, 62, -16, -6);
  addHouses(55, 66, -24, -14);
  addHouses(-9, 21, -18, -9);
  addHouses(24, 40, -23, -17);
  many(new BoxGeometry(1, 1, 1), 'white', walls);
  const pyramid = new ConeGeometry(0.72, 0.3, 4).rotateY(Math.PI / 4);
  for (const [color, places] of Object.entries(roofs)) {
    many(pyramid, color as keyof typeof roofs, places);
  }
  for (const [x, z, width, height, roof] of [
    [38, -12.5, 1.8, 3.6, 'tile'],
    [40.8, -9.5, 2.6, 1.9, 'hull'],
    [21.8, -12.5, 2.4, 1.4, 'roof'],
  ] as const) {
    mesh(island, new BoxGeometry(width, height, 1.3), 'white', x, GROUND + height / 2, z);
    mesh(island, new BoxGeometry(width + 0.15, 0.18, 1.45), roof, x, GROUND + height + 0.09, z);
    for (let y = 0.4; y < height - 0.2; y += 0.55) {
      mesh(island, new BoxGeometry(width - 0.3, 0.22, 0.04), 'glass', x, GROUND + y, z + 0.66);
    }
  }

  island.add(createCoconutPalms(mesh, GROUND));

  // Các núi lửa, cây phủ sườn.
  const terrain = createThoiLoi(mesh);
  island.add(terrain.group);
  const trees = terrain.trees;
  many(
    new IcosahedronGeometry(1, 0),
    'grass',
    trees.filter((_, index) => index % 3 === 0),
  );
  many(
    new IcosahedronGeometry(1, 0),
    'forest',
    trees.filter((_, index) => index % 3 !== 0),
  );
  // Hàng cây ven cảng, cổng Tò Vò và sóng vỗ rìa rạn.
  for (const x of [20.5, 22.6, 36.5, 43.5]) {
    const z = x < 30 ? -8.3 : -7.4;
    mesh(island, new CylinderGeometry(0.08, 0.13, 1.4, 6), 'wood', x, GROUND + 0.7, z);
    mesh(island, new IcosahedronGeometry(0.55, 0), 'grass', x, GROUND + 1.6, z);
  }
  const arch = mesh(island, new TorusGeometry(1.4, 0.4, 5, 9, Math.PI), 'rock', -3, 0.1, -42);
  arch.rotation.y = 1;
  const surf = new CircleGeometry(1, 8).rotateX(-Math.PI / 2);
  many(
    surf,
    'foam',
    Array.from({ length: 36 }, (_, index) => {
      const angle = (index / 36) * Math.PI * 1.5 + Math.PI * 0.75;
      return at(
        31 + Math.cos(angle) * 55,
        0.3,
        -23 + Math.sin(angle) * 25,
        0.5 + noise(index, 2),
        1,
        0.2,
      );
    }),
  );

  function dispose() {
    instanced.forEach((item) => item.dispose());
  }

  return { island, dispose };
}
