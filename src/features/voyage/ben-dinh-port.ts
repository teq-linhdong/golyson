/**
 * Cảng Bến Đình, dựng kiểu dáng theo ảnh do chủ dự án cung cấp: cầu dẫn dài từ bờ ra bến chữ T,
 * nhà ga hai tầng có vệt đỏ chéo và cột chữ V, sân lát có thảm cỏ.
 * Bến chạy theo trục x, tàu cập ở mép phía +z; mặt bằng cầu tàu ở `ben-dinh-layout.ts`.
 */

import {
  BoxGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Shape,
  TorusGeometry,
} from 'three';

import { benDinhPier } from './ben-dinh-layout';
import type { AddMesh, SceneColors } from './scene';
import { textTexture } from './text-texture';

/** Cao độ mặt đất của đảo. */
const GROUND = 0.9;

/** Khối có mặt đứng là đa giác `outline`, dày `depth` tính từ z = 0 về phía +z. */
function facade(outline: [number, number][], depth: number) {
  const shape = new Shape();
  outline.forEach(([x, y], index) => (index ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  return new ExtrudeGeometry(shape, { depth, bevelEnabled: false });
}

export function createBenDinhPort(mesh: AddMesh, colors: SceneColors) {
  const port = new Group();
  const box = (width: number, height: number, depth: number) =>
    new BoxGeometry(width, height, depth);

  // Bến và cầu dẫn: mặt đường sẫm, dầm bê tông, hàng trụ.
  const { approach, head } = benDinhPier;
  const west = head.x - head.length / 2;
  const east = head.x + head.length / 2;
  const north = head.z - head.depth / 2;
  const south = head.z + head.depth / 2;
  mesh(port, box(head.length, 0.24, head.depth), 'concrete', head.x, 0.68, head.z);
  mesh(port, box(head.length - 0.2, 0.06, head.depth - 0.2), 'rock', head.x, 0.83, head.z);
  const run = north - approach.fromZ;
  const middle = approach.fromZ + run / 2;
  mesh(port, box(approach.width, 0.22, run), 'concrete', approach.x, 0.69, middle);
  mesh(port, box(approach.width * 0.7, 0.05, run), 'white', approach.x, 0.82, middle);
  for (let x = west + 0.4; x < east; x += 0.9) {
    for (const z of [north + 0.2, south - 0.2]) {
      mesh(port, new CylinderGeometry(0.09, 0.09, 1.4, 6), 'concrete', x, 0, z);
    }
  }
  for (let z = approach.fromZ + 0.9; z < north - 0.3; z += 1.2) {
    for (const side of [-1, 1]) {
      const x = approach.x + side * approach.width * 0.35;
      mesh(port, new CylinderGeometry(0.08, 0.08, 1.4, 6), 'concrete', x, 0, z);
      mesh(port, box(0.04, 0.22, 1.15), 'white', approach.x + side * 0.48, 0.94, z);
    }
  }
  // Mép bến sơn vàng đen và đệm va.
  for (let index = 0; index < head.length / 0.4; index++) {
    const x = west + 0.2 + index * 0.4;
    mesh(port, box(0.4, 0.12, 0.08), index % 2 ? 'sun' : 'glass', x, 0.85, south);
  }
  for (let x = west + 0.6; x < east; x += 1.35) {
    mesh(port, new TorusGeometry(0.14, 0.06, 6, 10), 'glass', x, 0.48, south + 0.05);
  }
  // Cột đèn hai nhánh.
  for (const x of [west + 0.6, head.x, east - 0.6]) {
    mesh(port, new CylinderGeometry(0.025, 0.045, 2, 6), 'white', x, 1.85, north + 0.1);
    for (const side of [-1, 1]) {
      mesh(port, box(0.4, 0.035, 0.06), 'white', x + side * 0.19, 2.88, north + 0.1).rotation.z =
        side * 0.25;
    }
  }
  // Sân trước nhà ga, lối đi và thảm cỏ.
  mesh(port, box(16, 0.1, 9), 'concrete', 30.5, GROUND + 0.04, -11);
  for (const [x, z, width] of [
    [27.8, -7.8, 3],
    [34, -7.8, 4.2],
    [23.4, -9.5, 1.6],
  ] as const) {
    mesh(port, box(width, 0.08, 1.6), 'field', x, GROUND + 0.12, z);
  }

  // Nhà ga: mặt tiền hướng +z.
  const terminal = new Group();
  terminal.position.set(30.8, GROUND + 0.1, -11.8);
  mesh(terminal, box(6.6, 2.5, 2.4), 'white', 0.9, 1.25);
  // Mảng tường cao ở giữa và phải, mép trái xiên như ảnh.
  mesh(
    terminal,
    facade(
      [
        [-2.3, 1.45],
        [4.7, 1.45],
        [4.4, 2.95],
        [-2.6, 2.95],
      ],
      0.2,
    ),
    'concrete',
    0,
    0,
    1.15,
  );
  mesh(
    terminal,
    facade(
      [
        [-1.9, 0],
        [-0.1, 0],
        [-0.1, 1.45],
        [-2.3, 1.45],
      ],
      0.1,
    ),
    'concrete',
    0,
    0,
    1.18,
  );
  // Vệt đỏ chéo.
  mesh(
    terminal,
    facade(
      [
        [-0.75, 0],
        [-0.35, 0],
        [0.75, 2.4],
        [0.35, 2.4],
      ],
      0.08,
    ),
    'roof',
    0,
    0,
    1.34,
  );
  // Ô kính dải màu xanh ngọc.
  for (const [x, y] of [
    [-1.7, 2.6],
    [-0.9, 2.6],
    [-1.55, 2.15],
    [-1.4, 1.7],
    [-1.35, 0.95],
    [-1.25, 0.5],
    [1.7, 2.68],
    [2.55, 2.68],
  ] as const) {
    mesh(terminal, box(0.6, 0.12, 0.05), 'shallow', x, y, 1.38);
  }
  // Kính lớn bên phải, mái đua ngang và cột chữ V.
  for (const x of [1.3, 2.05, 2.8, 3.55]) {
    mesh(terminal, box(0.6, 0.6, 0.05), 'glass', x, 1.9, 1.37);
    mesh(terminal, box(0.6, 0.85, 0.05), 'glass', x, 0.5, 1.22);
  }
  mesh(terminal, box(4.9, 0.14, 0.8), 'white', 1.9, 1.3, 1.6);
  for (const side of [-1, 1]) {
    mesh(terminal, box(0.14, 1.35, 0.14), 'white', 2.4 + side * 0.3, 0.62, 1.85).rotation.z =
      -side * 0.42;
  }
  // Cánh trái: hai tầng mái tròn góc trên hàng cột xiên.
  for (const y of [1.3, 2.45]) {
    mesh(terminal, box(2.3, 0.16, 2.4), 'white', -3.5, y, 0.2);
    mesh(terminal, new CylinderGeometry(1.2, 1.2, 0.16, 14), 'white', -4.6, y, 0.2);
  }
  mesh(terminal, box(2.2, 1, 1.8), 'glass', -3.3, 1.87, 0.1);
  mesh(terminal, box(1.8, 1.2, 1.4), 'glass', -3.1, 0.62, -0.2);
  for (const [x, lean] of [
    [-5.2, 0.22],
    [-4.5, -0.22],
    [-3.7, 0.22],
    [-3.0, -0.22],
  ] as const) {
    mesh(terminal, box(0.13, 1.3, 0.13), 'white', x, 0.65, 1.15).rotation.z = lean;
  }
  const lettering = new MeshBasicMaterial({
    map: textTexture('CẢNG BẾN ĐÌNH', colors.roof, 896),
    transparent: true,
  });
  mesh(terminal, box(3.2, 0.56, 0.1), 'white', 2.9, 3.2, 1.25);
  const sign = new Mesh(new PlaneGeometry(3.1, 0.443), lettering);
  sign.position.set(2.9, 3.2, 1.31);
  terminal.add(sign);
  port.add(terminal);

  function dispose() {
    lettering.map?.dispose();
    lettering.dispose();
  }

  return { port, dispose };
}
