/**
 * Mô hình tàu cao tốc Sa Kỳ – Lý Sơn, dựng kiểu dáng theo ảnh do chủ dự án cung cấp.
 * Mũi hướng theo trục +x, mặt nước ở y = 0.
 */

import {
  BoxGeometry,
  BufferGeometry,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PlaneGeometry,
  Shape,
  SphereGeometry,
  TorusGeometry,
} from 'three';

import { addStar } from './flag';
import type { AddMesh, SceneColors } from './scene';
import { textTexture } from './text-texture';
import { createWavingFlag } from './waving-flag';

const NAME = 'GO LÝ SƠN';
const SOVEREIGNTY = 'Hoàng Sa, Trường Sa, Việt Nam';

const KEEL_Y = -0.2;

// Các mặt cắt dọc thân, từ đuôi đến mũi. Mũi vát: mép boong vươn xa hơn đáy.
const stations = [
  { deckX: -3.6, keelX: -3.5, deckHalf: 0.72, keelHalf: 0.6, deckY: 0.8 },
  { deckX: -1.2, keelX: -1.2, deckHalf: 0.78, keelHalf: 0.66, deckY: 0.8 },
  { deckX: 1.4, keelX: 1.4, deckHalf: 0.78, keelHalf: 0.62, deckY: 0.85 },
  { deckX: 2.8, keelX: 2.6, deckHalf: 0.55, keelHalf: 0.3, deckY: 0.98 },
  { deckX: 3.9, keelX: 3.2, deckHalf: 0.03, keelHalf: 0.01, deckY: 1.14 },
];

type Point = [number, number, number];
type Station = (typeof stations)[number];

const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

function stationAt(x: number): Station {
  const next = stations.findIndex((station) => station.deckX >= x);
  if (next <= 0) return next === 0 ? stations[0]! : stations.at(-1)!;
  const a = stations[next - 1]!;
  const b = stations[next]!;
  const t = (x - a.deckX) / (b.deckX - a.deckX);
  return {
    deckX: x,
    keelX: lerp(a.keelX, b.keelX, t),
    deckHalf: lerp(a.deckHalf, b.deckHalf, t),
    keelHalf: lerp(a.keelHalf, b.keelHalf, t),
    deckY: lerp(a.deckY, b.deckY, t),
  };
}

/** Điểm trên mạn tàu: `height` từ 0 (đáy) đến 1 (mép boong), `gap` là độ nổi khỏi mặt thân. */
function onSide(x: number, height: number, side: number, gap: number): Point {
  const station = stationAt(x);
  return [
    x,
    lerp(KEEL_Y, station.deckY, height),
    side * (lerp(station.keelHalf, station.deckHalf, height) + gap),
  ];
}

/** Lưới tam giác từ các tứ giác, mỗi tứ giác cho bốn đỉnh theo vòng. */
function quads(list: Point[][]) {
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    'position',
    new Float32BufferAttribute(
      list.flatMap(([a, b, c, d]) => [a!, b!, c!, a!, c!, d!].flat()),
      3,
    ),
  );
  geometry.computeVertexNormals();
  return geometry;
}

function hull() {
  const faces: Point[][] = [];
  for (let index = 1; index < stations.length; index++) {
    const [a, b] = [stations[index - 1]!, stations[index]!];
    for (const side of [-1, 1]) {
      faces.push([
        [a.keelX, KEEL_Y, side * a.keelHalf],
        [b.keelX, KEEL_Y, side * b.keelHalf],
        [b.deckX, b.deckY, side * b.deckHalf],
        [a.deckX, a.deckY, side * a.deckHalf],
      ]);
    }
    faces.push([
      [a.deckX, a.deckY, -a.deckHalf],
      [b.deckX, b.deckY, -b.deckHalf],
      [b.deckX, b.deckY, b.deckHalf],
      [a.deckX, a.deckY, a.deckHalf],
    ]);
  }
  const stern = stations[0]!;
  faces.push([
    [stern.keelX, KEEL_Y, -stern.keelHalf],
    [stern.keelX, KEEL_Y, stern.keelHalf],
    [stern.deckX, stern.deckY, stern.deckHalf],
    [stern.deckX, stern.deckY, -stern.deckHalf],
  ]);
  return quads(faces);
}

/** Dải sơn chạy dọc hai mạn, từ `from` đến `to` theo chiều dài tàu. */
function band(from: number, to: number, low: number, high: number) {
  const cuts = [from, ...stations.map((s) => s.deckX).filter((x) => x > from && x < to), to];
  const faces: Point[][] = [];
  for (const side of [-1, 1]) {
    for (let index = 1; index < cuts.length; index++) {
      const [a, b] = [cuts[index - 1]!, cuts[index]!];
      faces.push([
        onSide(a, low, side, 0.012),
        onSide(b, low, side, 0.012),
        onSide(b, high, side, 0.012),
        onSide(a, high, side, 0.012),
      ]);
    }
  }
  return quads(faces);
}

/**
 * Mặt dán chữ ôm theo một bên mạn, từ `from` đến `to` theo chiều dài tàu. Chữ đọc xuôi khi nhìn
 * từ ngoài vào, nên mạn trái chạy từ mũi về đuôi.
 */
function sideDecal(from: number, to: number, low: number, high: number, side: 1 | -1) {
  const inner = stations.map((s) => s.deckX).filter((x) => x > from && x < to);
  const cuts = [from, ...inner, to];
  if (side < 0) cuts.reverse();
  const faces: Point[][] = [];
  const uvs: number[] = [];
  for (let index = 1; index < cuts.length; index++) {
    const [a, b] = [cuts[index - 1]!, cuts[index]!];
    faces.push([
      onSide(a, low, side, 0.03),
      onSide(b, low, side, 0.03),
      onSide(b, high, side, 0.03),
      onSide(a, high, side, 0.03),
    ]);
    const [u, v] = [a, b].map((x) => Math.abs(x - cuts[0]!) / (to - from)) as [number, number];
    uvs.push(u, 0, v, 0, v, 1, u, 0, v, 1, u, 1);
  }
  return quads(faces).setAttribute('uv', new Float32BufferAttribute(uvs, 2));
}

/** Sọc chéo ở mạn, đầu trên ngả về phía mũi. */
function slash(x: number, width: number) {
  const lean = 0.45;
  return quads(
    [-1, 1].map((side) => [
      onSide(x, 0.02, side, 0.025),
      onSide(x + width, 0.02, side, 0.025),
      onSide(x + width + lean, 0.94, side, 0.025),
      onSide(x + lean, 0.94, side, 0.025),
    ]),
  );
}

/** Khối có hình chiếu cạnh là đa giác `outline`, dày `depth` và nằm giữa thân tàu. */
function prism(outline: [number, number][], depth: number) {
  const shape = new Shape();
  outline.forEach(([x, y], index) => (index ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  return new ExtrudeGeometry(shape, { depth, bevelEnabled: false }).translate(0, 0, -depth / 2);
}

export function createBoat(mesh: AddMesh, colors: SceneColors) {
  const boat = new Group();
  const box = (width: number, height: number, depth: number) =>
    new BoxGeometry(width, height, depth);

  // Thân và các dải sơn là mặt phẳng tự dựng, nên cần thấy được từ cả hai phía.
  const paints = new Map<keyof SceneColors, MeshLambertMaterial>();
  function paint(geometry: BufferGeometry, color: keyof SceneColors) {
    let material = paints.get(color);
    if (!material) {
      material = new MeshLambertMaterial({
        color: colors[color],
        flatShading: true,
        side: DoubleSide,
      });
      paints.set(color, material);
    }
    boat.add(new Mesh(geometry, material));
  }

  paint(hull(), 'hull');
  paint(band(-3.6, 3.9, 0.9, 1.02), 'white'); // be tàu
  paint(band(-3.6, -1.9, 0.66, 0.74), 'white');
  paint(band(-3.6, -1.9, 0.54, 0.62), 'roof');
  paint(slash(1.28, 0.12), 'white');
  paint(slash(1.44, 0.34), 'roof');
  paint(slash(1.82, 0.12), 'white');

  // Cabin khách: hai dãy cửa kính tối màu, mỗi ô có vách ngăn.
  mesh(boat, box(4.5, 0.7, 1.3), 'white', -0.15, 1.17);
  for (const [from, to] of [
    [-2, -0.65],
    [-0.35, 0.75],
  ] as const) {
    mesh(boat, box(to - from, 0.3, 1.32), 'glass', (from + to) / 2, 1.22);
    for (let x = from + 0.27; x < to - 0.1; x += 0.27) {
      mesh(boat, box(0.035, 0.3, 1.33), 'white', x, 1.22);
    }
  }

  // Tên tàu ở hai mạn; mạn trái quay 180° để chữ không bị ngược.
  const lettering = new MeshBasicMaterial({
    map: textTexture(NAME, colors.hull, 640),
    transparent: true,
  });
  for (const side of [-1, 1]) {
    for (const [x, width] of [
      [1.45, 1.3],
      [-2.0, 0.62],
    ] as const) {
      // Chữ nhỏ ở đuôi nằm dưới dãy cửa kính.
      const isMain = width > 1;
      const name = new Mesh(new PlaneGeometry(width, width / 5), lettering);
      name.position.set(isMain ? x : x + 0.4, isMain ? 1.17 : 0.945, side * 0.662);
      name.rotation.y = side > 0 ? 0 : Math.PI;
      boat.add(name);
    }
  }

  // Dòng chữ chủ quyền trên thân, giữa hai cụm sọc ở mũi và đuôi.
  const motto = new MeshBasicMaterial({
    map: textTexture(SOVEREIGNTY, colors.white, 1152),
    transparent: true,
  });
  for (const side of [-1, 1] as const) {
    boat.add(new Mesh(sideDecal(-1.75, 1.2, 0.4, 0.74, side), motto));
  }

  // Buồng lái: kính trước nghiêng.
  mesh(
    boat,
    prism(
      [
        [0.55, 1.52],
        [2.1, 1.52],
        [1.72, 2.12],
        [0.55, 2.12],
      ],
      1.02,
    ),
    'white',
  );
  mesh(
    boat,
    prism(
      [
        [0.75, 1.72],
        [1.97, 1.72],
        [1.79, 2.0],
        [0.75, 2.0],
      ],
      1.04,
    ),
    'glass',
  );
  const windscreen = mesh(boat, box(0.02, 0.36, 0.86), 'glass', 1.93, 1.85);
  windscreen.rotation.z = Math.atan2(0.38, 0.6);
  mesh(boat, box(1.35, 0.07, 1.12), 'white', 1.1, 2.15);

  // Cột đèn, ra đa và cờ đỏ sao vàng.
  mesh(boat, new CylinderGeometry(0.035, 0.05, 1.3, 6), 'white', 0.85, 2.82);
  mesh(boat, box(0.05, 0.05, 0.6), 'white', 0.85, 2.95);
  mesh(boat, box(0.45, 0.07, 0.12), 'white', 1.02, 2.65);
  mesh(boat, new SphereGeometry(0.13, 8, 6), 'white', 1.25, 2.35);
  mesh(boat, new SphereGeometry(0.06, 6, 4), 'glass', 0.85, 3.48);
  const ensign = createWavingFlag(colors, 0.5, 0.55, 3.25, 0);
  boat.add(ensign.flag);

  // Lan can boong trên, hai mũi và đuôi.
  function rail(from: number, to: number, y: number, halfAt: (x: number) => number) {
    const count = Math.max(1, Math.round((to - from) / 0.35));
    const step = (to - from) / count;
    for (const side of [-1, 1]) {
      for (let index = 0; index <= count; index++) {
        const x = from + index * step;
        mesh(boat, box(0.025, 0.3, 0.025), 'white', x, y + 0.15, side * halfAt(x));
        if (index === count) continue;
        const run = halfAt(x + step) - halfAt(x);
        const bar = mesh(
          boat,
          box(Math.hypot(step, run), 0.025, 0.025),
          'white',
          x + step / 2,
          y + 0.3,
          (side * (halfAt(x) + halfAt(x + step))) / 2,
        );
        bar.rotation.y = -side * Math.atan2(run, step);
      }
    }
  }
  rail(-2.35, 0.45, 1.52, () => 0.63);
  rail(2.2, 3.7, 0.95, (x) => stationAt(x).deckHalf - 0.03);

  // Phao bè màu cam trên nóc cabin.
  for (const x of [-0.95, -0.15]) {
    for (const z of [-0.3, 0.3]) {
      mesh(boat, new CylinderGeometry(0.16, 0.16, 0.6, 10), 'orange', x, 1.7, z).rotation.z =
        Math.PI / 2;
    }
  }

  // Tấm chắn đỏ có sao vàng ở gần đuôi.
  mesh(
    boat,
    prism(
      [
        [-2.35, 1.52],
        [-1.5, 1.52],
        [-1.8, 2.12],
        [-2.35, 2.12],
      ],
      1.3,
    ),
    'roof',
  );
  addStar(mesh, boat, 0.2, -2.02, 1.82, 0.652, 1);
  addStar(mesh, boat, 0.2, -2.02, 1.82, -0.652, -1);

  // Boong sau có mái che, lan can và lốp đệm va.
  mesh(boat, box(1.15, 0.05, 1.32), 'white', -2.95, 1.75);
  for (const x of [-3.45, -2.5]) {
    for (const z of [-0.62, 0.62]) {
      mesh(boat, box(0.035, 0.95, 0.035), 'white', x, 1.28, z);
    }
  }
  rail(-3.5, -2.45, 0.8, () => 0.68);
  // Thanh chắn ngang cuối đuôi, nối hai lan can bên; hai cột góc đã có sẵn.
  mesh(boat, box(0.025, 0.025, 1.36), 'white', -3.5, 1.1);
  for (const z of [-0.34, 0, 0.34]) {
    mesh(boat, box(0.025, 0.3, 0.025), 'white', -3.5, 0.95, z);
  }
  for (const side of [-1, 1]) {
    for (const x of [-3.3, -2.7]) {
      mesh(boat, new TorusGeometry(0.15, 0.065, 6, 12), 'glass', x, 0.55, side * 0.78);
    }
    mesh(boat, new TorusGeometry(0.13, 0.04, 6, 12), 'orange', 2.55, 1.13, side * 0.63);
  }

  function dispose() {
    ensign.dispose();
    paints.forEach((material) => material.dispose());
    lettering.map?.dispose();
    lettering.dispose();
    motto.map?.dispose();
    motto.dispose();
  }

  return { boat, waveFlag: ensign.wave, dispose };
}
