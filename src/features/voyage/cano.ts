/**
 * Ca nô đi Đảo Bé, dựng kiểu dáng theo ảnh do chủ dự án cung cấp: thân trắng có dải xanh sẫm, mui
 * bạt trên khung ống, khách mặc áo phao, máy gắn ngoài ở đuôi, lốp đệm ở mũi. Kích thước ước lượng.
 * Mũi hướng theo trục +x, mặt nước ở y = 0.
 */

import {
  BoxGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  IcosahedronGeometry,
  Shape,
  TorusGeometry,
} from 'three';

import { CANO_LENGTH } from './cano-layout';
import { addFlag } from './flag';
import type { AddMesh } from './scene';

/** Chiều dài khi dựng các khối; cả nhóm được thu về `CANO_LENGTH`. */
const DRAWN_LENGTH = 3.8;
const HALF = DRAWN_LENGTH / 2;

/** Lớp thân theo hình chiếu bằng (đuôi vuông, mũi nhọn), từ cao độ `bottom` đến `top`. */
function layer(bottom: number, top: number, halfWidth: number, bow: number) {
  const shape = new Shape();
  shape.moveTo(-HALF, -halfWidth);
  shape.lineTo(bow * 0.4, -halfWidth);
  shape.lineTo(bow, 0);
  shape.lineTo(bow * 0.4, halfWidth);
  shape.lineTo(-HALF, halfWidth);
  return new ExtrudeGeometry(shape, { depth: top - bottom, bevelEnabled: false })
    .rotateX(-Math.PI / 2)
    .translate(0, bottom, 0);
}

export function createCano(mesh: AddMesh) {
  const cano = new Group();
  const box = (width: number, height: number, depth: number) =>
    new BoxGeometry(width, height, depth);

  mesh(cano, layer(-0.1, 0.22, 0.52, HALF - 0.3), 'white');
  mesh(cano, layer(0.22, 0.34, 0.6, HALF - 0.08), 'hull');
  mesh(cano, layer(0.34, 0.56, 0.64, HALF), 'white');
  mesh(cano, layer(0.56, 0.58, 0.52, HALF - 0.2), 'concrete'); // sàn

  // Khách ngồi hai hàng, mặc áo phao.
  for (const x of [-1.1, -0.55, 0, 0.5]) {
    for (const z of [-0.3, 0.3]) {
      mesh(cano, box(0.24, 0.32, 0.3), 'orange', x, 0.76, z);
      mesh(cano, new IcosahedronGeometry(0.11, 0), 'soil', x, 1.03, z);
    }
  }

  // Kính chắn gió và mui bạt trên khung ống.
  mesh(cano, box(0.05, 0.34, 0.8), 'glass', 0.95, 0.75).rotation.z = 0.45;
  for (const x of [-1.35, -0.4, 0.55]) {
    for (const z of [-0.55, 0.55]) {
      mesh(cano, new CylinderGeometry(0.025, 0.025, 0.95, 5), 'white', x, 1.03, z);
    }
  }
  mesh(cano, box(2.3, 0.07, 1.22), 'azure', -0.4, 1.53);

  // Lan can mũi và lốp đệm.
  for (const side of [-1, 1]) {
    mesh(cano, box(0.03, 0.26, 0.03), 'white', 1.15, 0.69, side * 0.4);
    mesh(cano, box(0.75, 0.03, 0.03), 'white', 1.42, 0.82, side * 0.22).rotation.y = side * 0.52;
  }
  mesh(cano, new TorusGeometry(0.17, 0.07, 6, 10), 'glass', HALF - 0.05, 0.38).rotation.y =
    Math.PI / 2;

  // Máy gắn ngoài.
  mesh(cano, box(0.28, 0.36, 0.3), 'glass', -HALF - 0.14, 0.52);
  mesh(cano, box(0.1, 0.5, 0.1), 'rock', -HALF - 0.16, 0.14);

  // Cờ đỏ sao vàng sau mui.
  mesh(cano, new CylinderGeometry(0.02, 0.02, 1.2, 5), 'white', -1.65, 1.15);
  addFlag(mesh, cano, 0.5, -1.92, 1.6, 0);

  cano.scale.setScalar(CANO_LENGTH / DRAWN_LENGTH);
  return cano;
}
