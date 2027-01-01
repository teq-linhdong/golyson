/**
 * Đảo Lý Sơn giản lược theo ảnh chụp từ trên cao do chủ dự án cung cấp: nền đảo thấp viền cát,
 * ruộng tỏi chia ô, thị trấn ven bờ, núi lửa (địa hình theo lưới độ cao) và biển nông bao quanh.
 */

import {
  BoxGeometry,
  type BufferGeometry,
  CircleGeometry,
  ExtrudeGeometry,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  type Material,
  Matrix4,
  Shape,
} from 'three';

import { beachGeometry } from './beach';
import { beachPoints, shoreline } from './beach-layout';
import { daoLonPalms } from './coconut-layout';
import { createCoconutPalms } from './coconut-palm';
import { DAO_BE } from './dao-be-layout';
import { isInPolygon, noise } from './geometry';
import { channel } from './ferry-route';
import { createHouses, TILE_VILLAGE } from './houses';
import { coast } from './island-coast';
import { basin } from './harbor-layout';
import type { AddMesh, SceneColors } from './scene';
import { createThoiLoi } from './thoi-loi';
import { isOnSlope } from './thoi-loi-layout';
import { createToVoArch } from './to-vo-arch';

const GROUND = 0.9;

const CENTER = { x: 31, z: -23 };

/** Khoảng cách từ một điểm tới tim luồng vào cảng. */
function distanceToChannel(x: number, z: number) {
  return Math.min(
    ...channel.slice(1).map(([bx, bz], index) => {
      const [ax, az] = channel[index]!;
      const [dx, dz] = [bx - ax, bz - az];
      const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
      return Math.hypot(x - ax - dx * t, z - az - dz * t);
    }),
  );
}

/** Độ nông của biển quanh đảo, từ 0 (biển sâu) đến 1 (rạn nông). */
export function shallowness(x: number, z: number) {
  // Nước trong ao neo đậu sâu và sẫm hơn rạn xung quanh.
  if (isInPolygon(basin, x, z)) return 0.15;
  // Luồng vào cảng: sâu ở giữa, nông dần ra hai mép.
  const fairway = Math.min(1, Math.max(0, (distanceToChannel(x, z) - 4) / 3));
  const ripple = Math.sin(x * 0.9) * Math.sin(z * 0.7) * 0.05;
  const reef = (cx: number, cz: number, rx: number, rz: number) =>
    (1.22 - Math.hypot((x - cx) / rx, (z - cz) / rz) + ripple) / 0.22;
  const reefs = Math.min(
    1,
    Math.max(0, reef(31, -23, 58, 27), reef(80, -22, 12, 10), reef(DAO_BE.x, DAO_BE.z, 18, 15)),
  );
  return Math.min(reefs, fairway);
}

/** Khối đất có viền theo đường bờ, thu vào tâm theo `scale`. */
function landmass(scale: number, bottom: number, top: number) {
  const shape = new Shape();
  shoreline.forEach(([x, z], index) => {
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
  mesh(island, beachGeometry(beachPoints(), GROUND - 0.12, -0.35), 'sand');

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

  // Thị trấn: nhà dân san sát ven bờ, vài nhà cao tầng gần cảng.
  const homes: { x: number; z: number }[] = [];
  function addHouses(fromX: number, toX: number, fromZ: number, toZ: number) {
    for (let x = fromX; x < toX; x += 1.15) {
      for (let z = fromZ; z < toZ; z += 1.15) {
        const px = x + (noise(x, 1) - 0.5) * 0.3 + (noise(x, z) - 0.5) * 0.4;
        if (noise(z, x) < 0.22 || !isInland(px, z, 0.7) || isOnSlope(px, z)) continue;
        homes.push({ x: px, z });
      }
    }
  }
  addHouses(40, 62, -16, -6);
  addHouses(55, 66, -24, -14);
  addHouses(-9, 21, -18, -9);
  addHouses(24, 40, -23, -17);
  const village = createHouses(homes, GROUND, TILE_VILLAGE, material);
  island.add(village.group);
  instanced.push(...village.meshes);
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

  island.add(createCoconutPalms(mesh, daoLonPalms(), GROUND, 0.15));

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
  // Cổng Tò Vò và sóng vỗ rìa rạn.
  island.add(createToVoArch(mesh));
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
