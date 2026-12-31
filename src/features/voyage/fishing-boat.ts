/**
 * Tàu cá gỗ miền Trung, dựng theo ảnh do chủ dự án cung cấp: mũi cao với trụ mũi đỏ, thân sơn
 * nhiều dải màu, cabin phía lái, cột đèn phía mũi, lốp đệm và cờ đỏ sao vàng.
 * Các tỉ lệ là ước lượng từ ảnh, không theo số đo thật.
 */

import {
  BoxGeometry,
  BufferGeometry,
  CylinderGeometry,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  type Object3D,
  TorusGeometry,
  Vector3,
} from 'three';

import { addFlag } from './flag';
import type { AddMesh, SceneColors } from './scene';

type Color = keyof SceneColors;

/** Màu từ đáy lên mạn: đáy, thân dưới, chỉ, thân trên, be tàu. */
const liveries = {
  blue: ['roof', 'azure', 'sun', 'azure', 'roof'],
  teal: ['roof', 'teal', 'azure', 'teal', 'roof'],
  red: ['forest', 'forest', 'roof', 'trim', 'roof'],
} as const satisfies Record<string, readonly [Color, Color, Color, Color, Color]>;

export type Livery = keyof typeof liveries;

/** Ranh giữa các dải màu, tính theo phần chiều cao mạn. */
const LEVELS = [0, 0.32, 0.6, 0.72, 0.86, 1] as const;
const DECK = 0.86;

/** Các mặt cắt từ lái tới mũi: x, nửa bề rộng ở mép mạn, cao độ mép mạn, độ choãi của sống mũi. */
const STATIONS = [
  [-1.7, 0.42, 0.86, -0.14],
  [-1.25, 0.54, 0.74, -0.03],
  [-0.4, 0.58, 0.68, 0],
  [0.4, 0.58, 0.7, 0],
  [1, 0.5, 0.82, 0.12],
  [1.5, 0.32, 1.02, 0.34],
  [1.95, 0.02, 1.28, 0.55],
] as const;

type Station = readonly [x: number, half: number, top: number, rake: number];

/** Điểm trên mạn ở mặt cắt đã cho; `level` chạy từ 0 (đáy) tới 1 (mép mạn). */
function hullPoint([x, half, top, rake]: Station, level: number, side: 1 | -1) {
  const width = half * (0.55 + 0.45 * Math.min(1, level * 1.6));
  return new Vector3(x - rake * (1 - level), top * level, side * width);
}

/** Hai tam giác của tứ giác a-b-c-d, đi ngược chiều kim đồng hồ khi nhìn từ mặt ngoài. */
function quad(points: number[], a: Vector3, b: Vector3, c: Vector3, d: Vector3) {
  for (const { x, y, z } of [a, b, c, a, c, d]) points.push(x, y, z);
}

function surface(points: number[]) {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
  geometry.computeVertexNormals();
  return geometry;
}

/** Một dải màu chạy quanh hai mạn và vách lái. */
function hullBand(low: number, high: number, isTwoSided: boolean) {
  const points: number[] = [];
  const add = (a: Vector3, b: Vector3, c: Vector3, d: Vector3) => {
    quad(points, a, b, c, d);
    // Be tàu nhìn được từ cả trong lòng tàu.
    if (isTwoSided) quad(points, d, c, b, a);
  };
  for (let index = 1; index < STATIONS.length; index++) {
    const from = STATIONS[index - 1]!;
    const to = STATIONS[index]!;
    for (const side of [1, -1] as const) {
      const a = hullPoint(from, low, side);
      const b = hullPoint(to, low, side);
      const c = hullPoint(to, high, side);
      const d = hullPoint(from, high, side);
      if (side > 0) add(a, b, c, d);
      else add(b, a, d, c);
    }
  }
  const stern = STATIONS[0];
  add(
    hullPoint(stern, low, -1),
    hullPoint(stern, low, 1),
    hullPoint(stern, high, 1),
    hullPoint(stern, high, -1),
  );
  return surface(points);
}

function deck() {
  const points: number[] = [];
  for (let index = 1; index < STATIONS.length; index++) {
    const from = STATIONS[index - 1]!;
    const to = STATIONS[index]!;
    quad(
      points,
      hullPoint(from, DECK, 1),
      hullPoint(to, DECK, 1),
      hullPoint(to, DECK, -1),
      hullPoint(from, DECK, -1),
    );
  }
  return surface(points);
}

const box = (width: number, height: number, depth: number) => new BoxGeometry(width, height, depth);

/** Thanh tròn nối hai điểm: cột, cần, dây. */
function addPole(
  mesh: AddMesh,
  parent: Object3D,
  color: Color,
  radius: number,
  from: readonly [number, number, number],
  to: readonly [number, number, number],
) {
  const start = new Vector3(...from);
  const along = new Vector3(...to).sub(start);
  const pole = mesh(parent, new CylinderGeometry(radius, radius, along.length(), 4), color);
  pole.position.copy(start).addScaledVector(along, 0.5);
  pole.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), along.normalize());
}

/** Tàu cá có cờ đỏ sao vàng, dài khoảng 3,7 đơn vị, mũi hướng +x trước khi xoay. */
export function addFishingBoat(
  mesh: AddMesh,
  parent: Object3D,
  x: number,
  z: number,
  turn: number,
  scale = 1,
  livery: Livery = 'blue',
) {
  const colors = liveries[livery];
  const body = colors[1];
  const boat = new Group();
  boat.position.set(x, 0, z);
  boat.rotation.y = turn;
  boat.scale.setScalar(scale);

  colors.forEach((color, index) => {
    const isGunwale = index === colors.length - 1;
    mesh(boat, hullBand(LEVELS[index]!, LEVELS[index + 1]!, isGunwale), color);
  });
  mesh(boat, deck(), 'wood');

  // Trụ mũi đỏ vươn cao theo sống mũi.
  addPole(mesh, boat, 'roof', 0.065, [1.4, 0.02, 0], [2.02, 1.5, 0]);

  // Số hiệu tượng trưng ở hai bên mũi, không chép số của tàu thật.
  for (const side of [1, -1] as const) {
    const from = hullPoint(STATIONS[4], 0.73, side);
    const along = hullPoint(STATIONS[5], 0.73, side).sub(from);
    for (let digit = 0; digit < 5; digit++) {
      const at = from.clone().addScaledVector(along, 0.06 + digit * 0.19);
      mesh(boat, box(0.065, 0.11, 0.02), 'white', at.x, at.y, at.z + side * 0.012).rotation.y =
        Math.atan2(-along.z, along.x);
    }
  }

  // Lốp đệm treo dọc mạn.
  for (const side of [1, -1] as const) {
    for (const at of [-1.05, -0.35, 0.4]) {
      mesh(boat, new TorusGeometry(0.11, 0.04, 4, 8), 'glass', at, 0.4, side * 0.6);
    }
  }

  // Cabin phía lái: cửa sổ tối, mái chìa ra, phao và thùng trên mái.
  mesh(boat, box(1, 0.52, 0.74), 'white', -0.95, 0.88);
  for (const side of [1, -1] as const) {
    for (const at of [-1.25, -0.95, -0.65]) {
      mesh(boat, box(0.2, 0.2, 0.02), 'glass', at, 0.95, side * 0.376);
    }
    mesh(boat, box(1.06, 0.09, 0.02), body, -0.95, 0.71, side * 0.378);
    mesh(boat, box(1.2, 0.03, 0.03), body, -0.95, 1.36, side * 0.45);
    for (const at of [-1.5, -0.95, -0.4]) {
      mesh(boat, box(0.03, 0.18, 0.03), body, at, 1.27, side * 0.45);
    }
    for (const at of [-1.3, -0.85]) {
      mesh(boat, new TorusGeometry(0.09, 0.03, 4, 8), 'white', at, 1.26, side * 0.47);
    }
  }
  for (const at of [-0.75, -0.95, -1.15]) {
    mesh(boat, box(0.02, 0.2, 0.16), 'glass', -0.44, 0.95, at + 0.95);
  }
  mesh(boat, box(1.22, 0.08, 0.94), body, -0.95, 1.18);
  mesh(boat, box(0.3, 0.16, 0.34), 'orange', -1.15, 1.3, 0.12);
  mesh(boat, box(0.24, 0.13, 0.24), 'sun', -0.75, 1.29, -0.14);

  // Ngư cụ trên boong: đống lưới và thùng.
  const net = mesh(boat, new IcosahedronGeometry(0.28, 0), 'trim', 0.02, 0.64, -0.08);
  net.scale.set(1.4, 0.55, 1);
  mesh(boat, new CylinderGeometry(0.13, 0.13, 0.24, 7), body, 0.55, 0.72, 0.2);

  // Cột đèn phía mũi với cần cẩu và dây chằng.
  mesh(boat, box(0.11, 1.55, 0.11), body, 1.08, 1.45);
  mesh(boat, box(0.3, 0.06, 0.42), 'white', 1.08, 1.98);
  mesh(boat, box(0.17, 0.14, 0.17), 'roof', 1.08, 2.28);
  addPole(mesh, boat, 'white', 0.022, [1, 1.05, 0], [0, 1.75, 0]);
  addPole(mesh, boat, 'glass', 0.008, [1.08, 2.2, 0], [-0.55, 1.22, 0]);
  addPole(mesh, boat, 'glass', 0.008, [1.08, 2.2, 0], [1.98, 1.42, 0]);

  // Cột cờ và sào tre phía lái.
  for (const [at, top, depth] of [
    [-0.55, 2.05, -0.28],
    [-1.45, 1.95, 0.3],
    [-1.55, 2.15, -0.2],
  ] as const) {
    addPole(mesh, boat, 'wood', 0.015, [at, 1.2, depth], [at - 0.05, top, depth]);
  }
  addPole(mesh, boat, 'wood', 0.02, [1.08, 2.3, 0], [1.08, 2.75, 0]);
  addFlag(mesh, boat, 0.55, 0.8, 2.56, 0);
  addFlag(mesh, boat, 0.48, -1.85, 1.95, -0.2);

  parent.add(boat);
}
