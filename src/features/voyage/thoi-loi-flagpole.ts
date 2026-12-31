/**
 * Cột cờ Tổ quốc trên đỉnh Thới Lới, dựng theo ảnh do chủ dự án cung cấp: bệ đỏ bốn cạnh có gờ
 * trắng, thân vàng tám cạnh, đài có lan can, cột cờ, sân lễ có bậc, bồn cây và bia. Các khối dựng ở
 * cỡ gốc rồi thu cả nhóm về đúng độ cao trong `flagpole`; kích thước từng phần ước lượng.
 */

import { BoxGeometry, CylinderGeometry, Group, TorusGeometry } from 'three';

import { addFlag, addStar } from './flag';
import type { AddMesh } from './scene';
import { flagpole, flagpoleSpot } from './thoi-loi-layout';

const TURN = Math.PI * 2;

/** Khối tám cạnh có một mặt quay về phía trước (+z). */
const octagon = (top: number, bottom: number, height: number) =>
  new CylinderGeometry(top, bottom, height, 8).rotateY(Math.PI / 8);

/** Sân lễ trên nền đắp bằng mặt, mép sau (phía biển) có rào cây. */
function yard(mesh: AddMesh, group: Group) {
  const radius = 1.4;
  mesh(group, new CylinderGeometry(radius, radius + 0.9, 3.6, 16), 'scrub', 0, -1.8);
  mesh(group, new CylinderGeometry(radius, radius, 0.08, 16), 'concrete', 0, 0.02);
  mesh(group, octagon(0.95, 0.95, 0.05), 'tile', 0, 0.08);
  mesh(group, octagon(0.72, 0.72, 0.06), 'concrete', 0, 0.12);

  for (let index = 0; index < 11; index++) {
    const angle = Math.PI * (0.55 + index * 0.09);
    const hedge = new BoxGeometry(0.36, 0.16, 0.12).rotateY(angle);
    const [x, z] = [Math.sin(angle) * (radius - 0.08), Math.cos(angle) * (radius - 0.08)];
    mesh(group, hedge, 'forest', x, 0.14, z);
  }

  // Hai bồn cây cong phía trước và hai bồn tròn hai bên lối vào.
  for (const size of [1.08, 1.26]) {
    const bed = new TorusGeometry(size, 0.04, 4, 16, Math.PI * 0.6)
      .rotateX(Math.PI / 2)
      .rotateY(-Math.PI * 0.2);
    mesh(group, bed, 'tile', 0, 0.09);
  }
  for (const x of [-0.95, 0.95]) {
    mesh(group, new CylinderGeometry(0.17, 0.17, 0.1, 10), 'tile', x, 0.11, 0.62);
    mesh(group, new CylinderGeometry(0.12, 0.12, 0.08, 10), 'forest', x, 0.19, 0.62);
  }

  // Hai tấm bia bên phải.
  for (const z of [-0.62, -0.28]) {
    mesh(group, new BoxGeometry(0.06, 0.34, 0.26), 'tile', 1.08, 0.23, z);
    mesh(group, new BoxGeometry(0.02, 0.18, 0.1), 'white', 1.04, 0.25, z);
  }
}

/** Bệ bốn cạnh loe chân, gờ trắng ở góc, cửa hai bên và đai huy hiệu. */
function pedestal(mesh: AddMesh, group: Group) {
  const body = new CylinderGeometry(0.44, 0.62, 0.56, 4).rotateY(Math.PI / 4);
  mesh(group, body, 'roof', 0, 0.43);

  for (let corner = 0; corner < 4; corner++) {
    const fin = new BoxGeometry(0.09, 0.6, 0.09)
      .rotateZ(0.31)
      .translate(0.53, 0.43, 0)
      .rotateY(Math.PI / 4 + (corner * TURN) / 4);
    mesh(group, fin, 'white');
  }
  // Mặt trước đề chữ (thay bằng hai vạch vàng) và ngôi sao; ba mặt còn lại có cửa.
  addStar(mesh, group, 0.07, 0, 0.57, 0.39, 1);
  for (const [width, y] of [
    [0.3, 0.43],
    [0.36, 0.34],
  ] as const) {
    mesh(group, new BoxGeometry(width, 0.035, 0.02), 'sun', 0, y, 0.445 - (y - 0.15) * 0.232);
  }
  for (let side = 1; side < 4; side++) {
    const door = new BoxGeometry(0.2, 0.36, 0.03)
      .rotateX(-0.228)
      .translate(0, 0.37, 0.39)
      .rotateY((side * TURN) / 4);
    mesh(group, door, 'white');
  }

  mesh(group, new BoxGeometry(0.6, 0.22, 0.6), 'tile', 0, 0.82);
  for (let side = 0; side < 4; side++) {
    const medal = new CylinderGeometry(0.08, 0.08, 0.02, 12)
      .rotateX(Math.PI / 2)
      .translate(0, 0.82, 0.31)
      .rotateY((side * TURN) / 4);
    mesh(group, medal, 'sun');
  }
}

/** Thân vàng có sọc trắng và ô thông gió, đua ba bậc lên đài có lan can. */
function shaft(mesh: AddMesh, group: Group) {
  mesh(group, octagon(0.23, 0.26, 1.82), 'sun', 0, 1.84);
  for (let side = 0; side < 4; side++) {
    const turn = (side * TURN) / 4;
    const stripe = new BoxGeometry(0.07, 1.82, 0.02).translate(0, 1.84, 0.235).rotateY(turn);
    mesh(group, stripe, 'white');
    for (const y of [1.3, 1.75, 2.2]) {
      const slit = new BoxGeometry(0.035, 0.2, 0.01).translate(0, y, 0.25).rotateY(turn);
      mesh(group, slit, 'glass');
    }
  }

  mesh(group, octagon(0.31, 0.24, 0.1), 'sun', 0, 2.8);
  mesh(group, octagon(0.39, 0.31, 0.1), 'orange', 0, 2.9);
  mesh(group, octagon(0.45, 0.45, 0.09), 'sun', 0, 2.995);

  for (let post = 0; post < 16; post++) {
    const angle = (post / 16) * TURN;
    const [x, z] = [Math.sin(angle) * 0.41, Math.cos(angle) * 0.41];
    mesh(group, new BoxGeometry(0.02, 0.18, 0.02), 'concrete', x, 3.13, z);
  }
  const rail = new TorusGeometry(0.41, 0.015, 4, 16).rotateX(Math.PI / 2);
  mesh(group, rail, 'concrete', 0, 3.22);
}

/** Dựng sân và cột cờ; toạ độ tính từ tâm chân núi, mặt trước quay vào phía tây nam. */
export function createThoiLoiFlagpole(mesh: AddMesh) {
  const group = new Group();
  const { x, y, z } = flagpoleSpot();
  group.position.set(x, y, z);
  group.scale.setScalar(flagpole.scale);
  group.rotation.y = -Math.PI * 0.3;

  yard(mesh, group);
  pedestal(mesh, group);
  shaft(mesh, group);

  mesh(group, new CylinderGeometry(0.022, 0.03, 1.2, 6), 'rock', 0, 3.64);
  addFlag(mesh, group, 0.9, 0.47, 3.92, 0);

  return group;
}
