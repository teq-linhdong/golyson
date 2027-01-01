/**
 * Ca nô đi Đảo Bé, dựng kiểu dáng theo ảnh do chủ dự án cung cấp: thân trắng đáy xanh, mũi nhọn có
 * sàn xanh và lan can inox, ca-bin kín với dải cửa kính, kính lái nghiêng, trên mui có bè cứu sinh
 * và phao tròn, đệm gỗ bên mạn, máy gắn ngoài và cờ ở đuôi. Kích thước ước lượng.
 * Mũi hướng theo trục +x, mặt nước ở y = 0.
 */

import {
  BoxGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  Quaternion,
  Shape,
  TorusGeometry,
  Vector3,
} from 'three';

import { CANO_LENGTH } from './cano-layout';
import type { AddMesh, SceneColors } from './scene';
import { createWavingFlag } from './waving-flag';

/** Chiều dài khi dựng các khối; cả nhóm được thu về `CANO_LENGTH`. */
const DRAWN_LENGTH = 3.8;
const HALF = DRAWN_LENGTH / 2;
const DECK = 0.48;
const ROOF = 1.08;
const CABIN_HALF_WIDTH = 0.5;

type Point = [number, number];

function extrude(points: Point[], depth: number) {
  const shape = new Shape();
  points.forEach(([x, y], index) => (index ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  return new ExtrudeGeometry(shape, { depth, bevelEnabled: false });
}

/** Lớp thân theo hình chiếu bằng (đuôi vuông, mũi nhọn hơi phình), từ `bottom` đến `top`. */
function layer(bottom: number, top: number, halfWidth: number, bow: number) {
  const side: Point[] = [
    [-HALF, halfWidth],
    [0.5, halfWidth],
    [(0.5 + bow) / 2, halfWidth * 0.72],
  ];
  const mirrored = side.map(([x, z]): Point => [x, -z]).reverse();
  return extrude([...side, [bow, 0], ...mirrored], top - bottom)
    .rotateX(-Math.PI / 2)
    .translate(0, bottom, 0);
}

/** Khối ca-bin theo hình chiếu cạnh (x, y), rộng hai lần `halfWidth`. */
function profile(points: Point[], halfWidth: number) {
  return extrude(points, halfWidth * 2).translate(0, 0, -halfWidth);
}

export function createCano(mesh: AddMesh, colors: SceneColors) {
  const cano = new Group();
  const box = (width: number, height: number, depth: number) =>
    new BoxGeometry(width, height, depth);

  /** Thanh tròn nối hai điểm, dùng cho lan can, cột và khung kính. */
  function bar(from: Vector3, to: Vector3, radius: number, color: keyof SceneColors) {
    const along = to.clone().sub(from);
    const item = mesh(cano, new CylinderGeometry(radius, radius, along.length(), 5), color);
    item.position.copy(from).addScaledVector(along, 0.5);
    item.quaternion.copy(
      new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), along.normalize()),
    );
  }

  // Thân: đáy xanh, mạn trắng, viền xanh dưới mép sàn.
  mesh(cano, layer(-0.1, 0.2, 0.55, HALF - 0.28), 'teal');
  mesh(cano, layer(0.2, 0.4, 0.61, HALF - 0.08), 'white');
  mesh(cano, layer(0.4, 0.44, 0.65, HALF), 'teal');
  mesh(cano, layer(0.44, DECK, 0.63, HALF - 0.02), 'white');

  // Sàn mũi sơn xanh.
  mesh(
    cano,
    extrude(
      [
        [0.98, -0.46],
        [1.4, -0.36],
        [1.76, 0],
        [1.4, 0.36],
        [0.98, 0.46],
      ],
      0.02,
    ).rotateX(-Math.PI / 2),
    'teal',
    0,
    DECK,
  );

  // Ca-bin kín: chân trắng, dải kính (mặt trước nghiêng), mui trắng.
  const sill = DECK + 0.17;
  const head = ROOF - 0.1;
  mesh(
    cano,
    profile(
      [
        [-1.5, DECK],
        [1, DECK],
        [0.86, sill],
        [-1.5, sill],
      ],
      CABIN_HALF_WIDTH,
    ),
    'white',
  );
  mesh(
    cano,
    profile(
      [
        [-1.48, sill],
        [0.86, sill],
        [0.52, head],
        [-1.48, head],
      ],
      CABIN_HALF_WIDTH - 0.01,
    ),
    'glass',
  );
  mesh(
    cano,
    profile(
      [
        [-1.6, head],
        [0.64, head],
        [0.46, ROOF],
        [-1.54, ROOF],
      ],
      CABIN_HALF_WIDTH + 0.03,
    ),
    'white',
  );
  for (const side of [-1, 1]) {
    const z = side * CABIN_HALF_WIDTH;
    for (const x of [-1.46, -1.04, -0.62, -0.2, 0.22]) {
      mesh(cano, box(0.07, head - sill, 0.02), 'white', x, (sill + head) / 2, z);
    }
    bar(new Vector3(0.86, sill, z), new Vector3(0.52, head, z), 0.028, 'white');
  }
  bar(new Vector3(0.87, sill, 0), new Vector3(0.53, head, 0), 0.022, 'white');

  // Trên mui: bè cứu sinh màu cam, phao tròn, đèn và ăng-ten.
  mesh(cano, box(0.78, 0.15, 0.56), 'orange', -0.75, ROOF + 0.075);
  mesh(cano, box(0.62, 0.05, 0.42), 'orange', -0.75, ROOF + 0.175);
  for (const z of [-0.22, 0.22]) {
    mesh(cano, new TorusGeometry(0.14, 0.045, 5, 10), 'orange', 0.05, ROOF + 0.045, z).rotation.x =
      Math.PI / 2;
  }
  mesh(cano, box(0.14, 0.08, 0.2), 'concrete', 0.38, ROOF + 0.04);
  bar(new Vector3(-0.28, ROOF, -0.36), new Vector3(-0.28, ROOF + 0.55, -0.36), 0.012, 'concrete');

  for (const side of [-1, 1]) {
    // Lan can inox quanh mũi, cao dần về đầu mũi.
    const rail = [
      new Vector3(0.95, DECK + 0.2, side * 0.56),
      new Vector3(1.42, DECK + 0.23, side * 0.42),
      new Vector3(HALF - 0.04, DECK + 0.27, side * 0.05),
    ];
    rail.forEach((top, index) => {
      bar(new Vector3(top.x, DECK, top.z), top, 0.018, 'concrete');
      const next = rail[index + 1];
      if (next) bar(top, next, 0.022, 'concrete');
    });
    // Đệm gỗ treo bên mạn.
    for (const x of [-1.3, -0.5, 0.3]) {
      mesh(cano, box(0.09, 0.3, 0.05), 'wood', x, 0.3, side * 0.68);
    }
    // Lan can đuôi.
    bar(
      new Vector3(-1.82, DECK, side * 0.55),
      new Vector3(-1.82, 0.74, side * 0.55),
      0.018,
      'concrete',
    );
    bar(
      new Vector3(-1.82, 0.74, side * 0.55),
      new Vector3(-1.52, 0.74, side * 0.55),
      0.018,
      'concrete',
    );
  }
  bar(
    new Vector3(HALF - 0.04, DECK + 0.27, -0.05),
    new Vector3(HALF - 0.04, DECK + 0.27, 0.05),
    0.022,
    'concrete',
  );

  // Máy gắn ngoài.
  mesh(cano, box(0.28, 0.36, 0.34), 'glass', -HALF - 0.14, 0.46);
  mesh(cano, box(0.1, 0.5, 0.1), 'rock', -HALF - 0.16, 0.08);

  // Cờ đỏ sao vàng ở đuôi mui.
  bar(new Vector3(-1.45, ROOF, 0), new Vector3(-1.52, ROOF + 0.72, 0), 0.022, 'concrete');
  const ensign = createWavingFlag(colors, 0.46, -1.74, ROOF + 0.56, 0);
  cano.add(ensign.flag);

  cano.scale.setScalar(CANO_LENGTH / DRAWN_LENGTH);
  return { cano, waveFlag: ensign.wave, dispose: ensign.dispose };
}
