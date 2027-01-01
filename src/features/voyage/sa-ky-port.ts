/**
 * Cảng Sa Kỳ, dựng kiểu dáng theo ảnh do chủ dự án cung cấp: nhà ga mái ngói đỏ, bờ kè bê tông,
 * tàu neo, xóm nhà và rừng cây phía sau. Bờ kè chạy theo trục x, mặt hướng ra phía +z.
 */

import {
  BoxGeometry,
  BufferGeometry,
  CylinderGeometry,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  TorusGeometry,
} from 'three';

import { addFishingBoat, addLargeFishingBoat } from './fishing-boat';
import { SHIP_SCALE } from './ship-scale';
import type { AddMesh, SceneColors } from './scene';
import { textTexture } from './text-texture';

/** Cao độ mặt bờ kè. */
const GROUND = 0.9;
/** Mép bờ kè giáp nước. */
const EDGE = 1.8;

/** Mái bốn dốc: hai mặt hình thang và hai đầu hồi tam giác. */
function hipRoof(halfWidth: number, halfDepth: number, ridge: number, height: number) {
  const [w, d, r, h] = [halfWidth, halfDepth, ridge, height];
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    'position',
    new Float32BufferAttribute(
      [
        [-w, 0, d, w, 0, d, r, h, 0],
        [-w, 0, d, r, h, 0, -r, h, 0],
        [w, 0, -d, -w, 0, -d, -r, h, 0],
        [w, 0, -d, -r, h, 0, r, h, 0],
        [w, 0, d, w, 0, -d, r, h, 0],
        [-w, 0, -d, -w, 0, d, -r, h, 0],
      ].flat(),
      3,
    ),
  );
  geometry.computeVertexNormals();
  return geometry;
}

export function createSaKyPort(
  mesh: AddMesh,
  material: (color: keyof SceneColors) => Material,
  colors: SceneColors,
) {
  const port = new Group();
  const box = (width: number, height: number, depth: number) =>
    new BoxGeometry(width, height, depth);

  // Nền cảng và bờ kè có lốp đệm va.
  mesh(port, box(30, 1.5, 34), 'concrete', -37, GROUND - 0.75, EDGE - 17);
  mesh(port, box(30, 0.14, 0.25), 'white', -37, GROUND, EDGE - 0.12);
  for (let x = -50; x < -22; x += 1.6) {
    mesh(port, new TorusGeometry(0.24, 0.1, 6, 10), 'glass', x, 0.45, EDGE + 0.06);
  }

  function addBuilding(
    x: number,
    z: number,
    width: number,
    height: number,
    roof: keyof SceneColors,
    turn = 0,
  ) {
    const house = new Group();
    house.position.set(x, GROUND, z);
    house.rotation.y = turn;
    mesh(house, box(width, height, 1.3), 'white', 0, height / 2);
    mesh(house, hipRoof(width / 2 + 0.15, 0.85, width / 4, 0.6), roof, 0, height);
    for (let offset = -width / 2 + 0.35; offset < width / 2 - 0.2; offset += 0.6) {
      mesh(house, box(0.28, 0.4, 0.04), 'glass', offset, height / 2, 0.65);
    }
    port.add(house);
  }

  // Nhà ga hành khách.
  const terminal = new Group();
  terminal.position.set(-28.4, GROUND, -4.6);
  mesh(terminal, box(9.4, 0.2, 4.4), 'concrete', 0, 0.1);
  mesh(terminal, box(9, 2.6, 3.6), 'white', 0, 1.5);
  mesh(terminal, box(9.5, 0.2, 4.1), 'white', 0, 2.9);
  mesh(terminal, hipRoof(4.9, 2.2, 2.6, 1.5), 'tile', 0, 3);
  for (const x of [-4, -3.1, -2.2, 2.2, 3.1, 4]) {
    mesh(terminal, box(0.45, 1.75, 0.05), 'glass', x, 1.3, 1.8);
    mesh(terminal, box(0.45, 0.05, 0.07), 'white', x, 1.55, 1.82);
    mesh(terminal, box(0.05, 1.75, 0.07), 'white', x, 1.3, 1.82);
  }
  for (const x of [-4.5, -3.55, -2.65, -1.7, 1.7, 2.65, 3.55, 4.5]) {
    mesh(terminal, box(0.18, 2.6, 0.12), 'white', x, 1.5, 1.85);
  }
  // Sảnh đón nhô ra, có biển tên.
  mesh(terminal, box(2.4, 1.6, 0.05), 'glass', 0, 1.0, 1.81);
  for (const x of [-1.5, -0.55, 0.55, 1.5]) {
    mesh(terminal, new CylinderGeometry(0.11, 0.11, 2, 8), 'white', x, 1.2, 2.55);
  }
  mesh(terminal, box(3.6, 0.2, 1.1), 'white', 0, 2.25, 2.3);
  mesh(terminal, box(4.6, 0.62, 0.14), 'white', 0, 2.65, 2.8);
  const lettering = new MeshBasicMaterial({
    map: textTexture('NHÀ GA CẢNG SA KỲ', colors.roof, 1024),
    transparent: true,
  });
  const sign = new Mesh(new PlaneGeometry(4.4, 0.55), lettering);
  sign.position.set(0, 2.65, 2.88);
  terminal.add(sign);
  port.add(terminal);

  // Cột đèn cao.
  for (const x of [-34.5, -23]) {
    mesh(port, new CylinderGeometry(0.05, 0.09, 6.4, 6), 'rock', x, GROUND + 3.2, -0.6);
    mesh(port, box(0.9, 0.1, 0.15), 'rock', x, GROUND + 6.4, -0.6);
    for (const side of [-0.4, 0.4]) {
      mesh(port, box(0.22, 0.16, 0.22), 'sun', x + side, GROUND + 6.3, -0.6);
    }
  }

  // Xe khách và xe tải đậu cạnh nhà ga.
  function addVehicle(x: number, z: number, color: keyof SceneColors) {
    mesh(port, box(2.4, 0.8, 1), color, x, GROUND + 0.65, z);
    mesh(port, box(2.2, 0.32, 1.02), 'glass', x, GROUND + 0.82, z);
    for (const dx of [-0.75, 0.75]) {
      for (const dz of [-0.45, 0.45]) {
        mesh(
          port,
          new CylinderGeometry(0.22, 0.22, 0.18, 10),
          'glass',
          x + dx,
          GROUND + 0.22,
          z + dz,
        ).rotation.x = Math.PI / 2;
      }
    }
  }
  addVehicle(-35.6, -3.4, 'roof');
  addVehicle(-36.2, -5.2, 'white');

  // Xóm nhà quanh cảng và hai bồn chứa phía sau.
  const roofs = ['tile', 'roof', 'hull', 'tile', 'trim'] as const;
  const houses = [
    [-49, -2],
    [-45.6, -4.5],
    [-42, -1.6],
    [-39, -4],
    [-47, -9],
    [-43, -10],
    [-39, -9.5],
    [-35, -9],
    [-31.5, -10.5],
    [-27, -10],
    [-23.5, -8.5],
    [-23.8, -12.5],
    [-36, -13],
    [-45, -14],
  ] as const;
  houses.forEach(([x, z], index) => {
    const turn = ((index % 3) - 1) * 0.25;
    addBuilding(x, z, 2 + (index % 3) * 0.5, 1 + (index % 2) * 0.5, roofs[index % 5]!, turn);
  });
  for (const x of [-33, -30.8]) {
    mesh(port, new CylinderGeometry(0.85, 0.85, 2.2, 12), 'white', x, GROUND + 1.1, -14);
  }

  // Đồi thấp phủ rừng: cây đặt theo lưới lệch, vẽ bằng một lần gọi cho mỗi màu.
  mesh(port, box(30, 1.2, 14), 'forest', -37, GROUND + 0.5, -24);
  const crown = new IcosahedronGeometry(1, 0);
  const trees = (['forest', 'grass'] as const).map((color) => {
    const tree = new InstancedMesh(crown, material(color), 150);
    tree.count = 0;
    port.add(tree);
    return tree;
  });
  const placement = new Matrix4();
  for (let row = 0; row < 9; row++) {
    for (let column = 0; column < 26; column++) {
      const x = -51 + column * 1.12 + (row % 2) * 0.55 + Math.sin(column * 7 + row) * 0.25;
      const z = -17.5 - row * 1.4;
      const size = 0.7 + Math.abs(Math.sin(column * 3.1 + row * 1.7)) * 0.35;
      const tree = trees[(column * 5 + row * 3) % 7 === 0 ? 1 : 0]!;
      placement.makeScale(size, size * 1.5, size);
      placement.setPosition(x, GROUND + 0.9 + Math.min(row, 5) * 0.35, z);
      tree.setMatrixAt(tree.count++, placement);
    }
  }

  // Tàu cá neo dọc bến, phía trái cầu tàu khách; chiếc gần cầu tàu là tàu xa bờ cỡ lớn.
  addLargeFishingBoat(mesh, port, -37.2, EDGE + 0.65, 0, 1.1 * SHIP_SCALE);
  for (const [x, livery] of [
    [-42.4, 'red'],
    [-47.4, 'teal'],
  ] as const) {
    addFishingBoat(mesh, port, x, EDGE + 0.65, 0, 1.2 * SHIP_SCALE, livery);
  }

  function dispose() {
    lettering.map?.dispose();
    lettering.dispose();
    trees.forEach((tree) => tree.dispose());
  }

  return { port, dispose };
}
