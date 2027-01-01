/**
 * Cầu tàu Đảo Bé và cảnh bờ quanh đó, theo ảnh do chủ dự án cung cấp: đường dẫn bê tông có chân kè
 * sẫm ra sàn rộng, tàu cá cập bên, thúng chai trên cát, cổng vào xóm. Kích thước ước lượng.
 */

import { BoxGeometry, CylinderGeometry, Group, TorusGeometry } from 'three';

import { daoBePier } from './dao-be-layout';
import { addFishingBoat } from './fishing-boat';
import type { AddMesh } from './scene';
import { SHIP_SCALE } from './ship-scale';

/** Cao độ mặt cầu, sát mặt nước. */
const DECK = 0.38;

/** Thúng chai úp trên cát: x, z, cao độ mặt cát. */
const BASKETS = [
  [-4.1, 6.7, 0.48],
  [-4.75, 6.95, 0.36],
  [-5.45, 6.6, 0.4],
  [-4.55, 7.4, 0.2],
  [-6, 6.7, 0.24],
  [-1.6, 6.9, 0.42],
  [-0.9, 7.1, 0.38],
] as const;

export function createDaoBePier(mesh: AddMesh) {
  const pier = new Group();
  const box = (width: number, height: number, depth: number) =>
    new BoxGeometry(width, height, depth);
  const { x, rootZ, head } = daoBePier;
  const north = head.z - head.depth / 2;
  const landing = 6.8;

  // Đoạn dốc từ xóm xuống, rồi đường dẫn trên chân kè, hai bên có gờ.
  const drop = 0.94 - DECK;
  mesh(
    pier,
    box(0.6, 0.12, Math.hypot(landing - rootZ, drop)),
    'concrete',
    x,
    DECK - 0.06 + drop / 2,
    (rootZ + landing) / 2,
  ).rotation.x = Math.atan2(drop, landing - rootZ);
  const length = north - landing;
  const middle = (landing + north) / 2;
  mesh(pier, box(0.52, 0.65, length), 'rock', x, DECK - 0.4, middle);
  mesh(pier, box(0.6, 0.1, length), 'concrete', x, DECK - 0.05, middle);
  for (const side of [-1, 1]) {
    mesh(pier, box(0.08, 0.1, length), 'white', x + side * 0.27, DECK + 0.04, middle);
  }

  // Sàn cập tàu: thân kè sẫm, mặt bê tông, đệm va và cọc buộc.
  mesh(pier, box(head.width - 0.1, 0.7, head.depth - 0.1), 'rock', head.x, DECK - 0.45, head.z);
  mesh(pier, box(head.width, 0.14, head.depth), 'concrete', head.x, DECK - 0.07, head.z);
  const east = head.x + head.width / 2;
  const west = head.x - head.width / 2;
  const south = head.z + head.depth / 2;
  for (let along = west + 0.25; along < east; along += 0.42) {
    mesh(pier, new TorusGeometry(0.09, 0.04, 4, 8), 'glass', along, 0.12, south);
    mesh(pier, box(0.08, 0.1, 0.08), 'white', along, DECK + 0.05, south - 0.08);
  }
  for (let along = north + 0.3; along < south; along += 0.5) {
    mesh(pier, new TorusGeometry(0.09, 0.04, 4, 8), 'glass', east, 0.12, along).rotation.y =
      Math.PI / 2;
  }

  addFishingBoat(mesh, pier, west - 0.5, head.z, Math.PI / 2, SHIP_SCALE, 'red');

  // Thúng chai: vành màu, lòng thúng sáng.
  BASKETS.forEach(([bx, bz, y], index) => {
    const paint = (['azure', 'teal', 'hull'] as const)[index % 3]!;
    mesh(pier, new CylinderGeometry(0.22, 0.14, 0.14, 10), paint, bx, y + 0.06, bz);
    mesh(pier, new CylinderGeometry(0.16, 0.16, 0.03, 10), 'straw', bx, y + 0.14, bz);
  });

  // Cổng vào xóm ở đầu đường dẫn.
  for (const side of [-1, 1]) {
    mesh(pier, box(0.1, 0.8, 0.1), 'trim', x + side * 0.38, 1.3, rootZ);
  }
  mesh(pier, box(0.96, 0.16, 0.12), 'trim', x, 1.75, rootZ);

  return pier;
}
