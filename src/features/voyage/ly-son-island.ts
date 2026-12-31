/**
 * Đảo Lý Sơn giản lược theo ảnh chụp từ trên cao do chủ dự án cung cấp: nền đảo thấp viền cát,
 * ruộng tỏi chia ô, thị trấn ven bờ, núi lửa có hồ chứa nước trên miệng và biển nông bao quanh.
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
  LatheGeometry,
  type Material,
  Matrix4,
  Shape,
  TorusGeometry,
  Vector2,
} from 'three';

import { DAO_BE } from './dao-be-layout';
import { isInPolygon, noise } from './geometry';
import { basin } from './harbor-layout';
import type { AddMesh, SceneColors } from './scene';
import { volcanoes, type Volcano } from './volcanoes';

const GROUND = 0.9;

// Đường bờ (x, z), diện tích khoảng 2.850 đơn vị vuông (≈ 10 km², xem `harbor-layout.ts`). Cảng Bến Đình ở giữa đảo theo chiều đông tây; bờ tây lùi vào để tàu đi qua.
const coast: [number, number][] = [
  [-20, -21],
  [-17, -15],
  [-8, -11],
  [2, -10],
  [10, -9],
  [20, -7.5],
  [26, -6],
  [39, -5.5],
  [46, -8],
  [52, -10.5],
  [60, -12],
  [65, -15],
  [66.5, -18.5],
  [67, -25.5],
  [77, -26],
  [80, -30],
  [76, -36],
  [66, -39.5],
  [52, -42],
  [44, -43],
  [30, -42],
  [16, -41],
  [4, -41],
  [-6, -39],
  [-13, -34],
  [-18, -28],
];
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
    Math.max(0, reef(31, -23, 58, 23), reef(80, -22, 12, 10), reef(DAO_BE.x, DAO_BE.z, 17, 12)),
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

/** Độ méo của sườn núi theo hướng, để miệng núi không tròn đều. */
const bulge = (angle: number, seed: number) =>
  1 + Math.sin(angle * 2 + seed) * 0.08 + Math.sin(angle * 5 + seed * 3) * 0.05;

/** Nón núi lửa: sườn ngoài dốc lên vành miệng rồi trũng xuống đáy. */
function crater({ radius, rim, height, segments }: Volcano, seed: number) {
  const profile = [
    [radius, 0],
    [radius * 0.82, height * 0.4],
    [(radius + rim) / 2, height * 0.8],
    [rim, height],
    [rim * 0.82, height * 0.96],
    [rim * 0.55, height * 0.68],
    [0.01, height * 0.66],
  ].map(([x, y]) => new Vector2(x, y));
  const geometry = new LatheGeometry(profile, segments);
  const points = geometry.attributes.position!;
  for (let index = 0; index < points.count; index++) {
    const [x, z] = [points.getX(index), points.getZ(index)];
    const scale = bulge(Math.atan2(x, z), seed);
    points.setX(index, x * scale);
    points.setZ(index, z * scale);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function isFree(x: number, z: number) {
  if (x > 21 && x < 39 && z > -16) return false; // cảng
  return volcanoes.every((hill) => Math.hypot(x - hill.x, z - hill.z) > hill.radius + 0.4);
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
    for (let z = -45; z < -6; z += 1.5) {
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
        if (volcanoes.some((hill) => Math.hypot(px - hill.x, z - hill.z) < hill.radius)) continue;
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

  // Năm ngọn núi lửa, cây phủ sườn.
  const trees: Matrix4[] = [];
  for (const [index, volcano] of volcanoes.entries()) {
    const { x, z, radius, rim, height } = volcano;
    const isThoiLoi = volcano.name === 'Thới Lới';
    mesh(island, crater(volcano, index * 1.7), 'forest', x, GROUND, z);
    mesh(
      island,
      new CircleGeometry(rim * 0.55, volcano.segments).rotateX(-Math.PI / 2),
      'field',
      x,
      GROUND + height * 0.67,
      z,
    );
    // Thới Lới có hồ chứa nước trong miệng và đường đất lên đỉnh.
    if (isThoiLoi) {
      mesh(
        island,
        new CircleGeometry(rim * 0.36, 14).rotateX(-Math.PI / 2),
        'shallow',
        x - 0.6,
        GROUND + height * 0.69,
        z + 0.5,
      );
    }
    if (index < 2) {
      const road = mesh(
        island,
        new TorusGeometry((radius + rim) / 2, 0.14, 3, 24, Math.PI * 1.1),
        isThoiLoi ? 'straw' : 'tile',
        x,
        GROUND + height * 0.8,
        z,
      );
      road.rotation.set(Math.PI / 2, 0, -0.1);
    }
    for (let count = 0; count < radius * (index < 2 ? 26 : 9); count++) {
      const angle = noise(count, index) * Math.PI * 2;
      const climb = noise(index + 3, count);
      // Phần lớn cây ở sườn ngoài, một ít trên vành.
      const reach = (radius - (radius - rim) * climb) * bulge(angle, index * 1.7);
      const y = climb < 0.4 ? height * climb : height * (0.4 + ((climb - 0.4) / 0.6) * 0.6);
      const size = 0.18 + noise(count, count) * 0.26;
      trees.push(
        at(
          x + Math.sin(angle) * reach,
          GROUND + y + 0.1,
          z + Math.cos(angle) * reach,
          size,
          size,
          size,
        ),
      );
    }
  }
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
  // Vách đá ở sườn Thới Lới.
  const thoiLoi = volcanoes[0];
  for (const [dx, dz, size] of [
    [7, 4.8, 1.6],
    [8.7, 2.3, 1.4],
    [5.2, 6.9, 1.2],
  ] as const) {
    mesh(
      island,
      new IcosahedronGeometry(size, 0),
      'soil',
      thoiLoi.x + dx,
      GROUND + 1.1,
      thoiLoi.z + dz,
    );
  }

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
        -23 + Math.sin(angle) * 22,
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
