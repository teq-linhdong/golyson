/**
 * Các núi trên đảo dựng từ lưới độ cao thật. Riêng Thới Lới có hồ đập trên đỉnh, rừng quanh hồ và
 * sườn tây nam, vách đá phía biển bắc, nhà ở vai núi, đường bê tông và cột cờ. Màu, cây, đường và nhà ước lượng theo
 * ảnh do chủ dự án cung cấp.
 */

import {
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  ConeGeometry,
  Float32BufferAttribute,
  Group,
  Matrix4,
  Shape,
  ShapeGeometry,
  TubeGeometry,
  Vector3,
} from 'three';

import { noise } from './geometry';
import { crater, fromCrater } from './gieng-tien-layout';
import { giengTienTone, giengTienTrees, giengTienPath } from './gieng-tien';
import type { AddMesh, SceneColors } from './scene';
import { createThoiLoiFlagpole } from './thoi-loi-flagpole';
import {
  bounds,
  elevationAt,
  flagpole,
  FOOT,
  heightAt,
  lake,
  lakeShore,
  RISE,
} from './thoi-loi-layout';
import { createWindbreak } from './thoi-loi-plants';
import { createOrphanRock, orphanRock } from './thoi-loi-rock';

/** Cạnh một ô của mặt núi, theo đơn vị mô hình. */
const CELL = 0.65;

/** Phía đông mốc này là núi Thới Lới. */
const THOI_LOI_WEST = 37;

/** Rừng phủ quanh hồ (trừ phía bắc) và sườn tây nam. */
function isWooded(x: number, z: number) {
  const [dx, dz] = [x - lake.x, z - lake.z];
  const reach = Math.hypot(dx, dz);
  return (reach < 6.5 && dz > -3) || (dx < -4 && dz > -5);
}

/** Màu một mảnh mặt núi theo độ dốc và vị trí. */
function tone(x: number, z: number, steep: number, facing: number): keyof SceneColors {
  const patch = noise(Math.floor(x / 1.6), Math.floor(z / 1.6));
  // Chỏm trống cỏ và đất quanh hòn đá mồ côi.
  if (Math.hypot(x - orphanRock.x, z - orphanRock.z) < 2.2) return 'grass';
  if (fromCrater(x, z).reach < crater.radius + 2.6) return giengTienTone(x, z, steep, facing);
  // Vách đá quay ra biển bắc.
  if (steep > 1 && facing < -0.5) return patch < 0.5 ? 'soil' : 'crag';
  // Các núi phía tây cây phủ gần kín.
  if (x < THOI_LOI_WEST) return patch < 0.75 ? 'forest' : 'grass';
  if (isWooded(x, z)) return patch < 0.85 ? 'forest' : 'grass';
  if (steep > 1.2) return 'crag';
  return patch < 0.25 ? 'scrub' : 'grass';
}

/** Mặt núi, tách thành một khối cho mỗi màu. */
function body() {
  const faces = new Map<keyof SceneColors, number[]>();
  const { minX, maxX, minZ, maxZ } = bounds;
  const [columns, rows] = [Math.ceil((maxX - minX) / CELL), Math.ceil((maxZ - minZ) / CELL)];
  const [stepX, stepZ] = [(maxX - minX) / columns, (maxZ - minZ) / rows];
  const corner = (column: number, row: number) => {
    const [x, z] = [minX + column * stepX, minZ + row * stepZ];
    return new Vector3(x, heightAt(x, z), z);
  };
  const add = (a: Vector3, b: Vector3, c: Vector3) => {
    const points = [a, b, c];
    if (!points.some((point) => elevationAt(point.x, point.z) > FOOT)) return;
    const normal = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
    const color = tone(
      (a.x + b.x + c.x) / 3,
      (a.z + b.z + c.z) / 3,
      Math.hypot(normal.x, normal.z) / Math.max(normal.y, 0.01),
      normal.z,
    );
    const list = faces.get(color) ?? [];
    faces.set(color, list);
    for (const point of points) list.push(point.x, point.y, point.z);
  };
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const [nw, ne] = [corner(column, row), corner(column + 1, row)];
      const [sw, se] = [corner(column, row + 1), corner(column + 1, row + 1)];
      add(nw, sw, ne);
      add(ne, sw, se);
    }
  }
  return [...faces].map(([color, points]) => {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
    geometry.computeVertexNormals();
    return [color, geometry] as const;
  });
}

/** Đường bê tông bám mặt núi qua các mốc (x, z). */
function road(stops: [number, number][], width = 0.11) {
  const points: Vector3[] = [];
  for (let index = 1; index < stops.length; index++) {
    const [fromX, fromZ] = stops[index - 1]!;
    const [toX, toZ] = stops[index]!;
    for (let step = index === 1 ? 0 : 1; step <= 8; step++) {
      const x = fromX + ((toX - fromX) * step) / 8;
      const z = fromZ + ((toZ - fromZ) * step) / 8;
      points.push(new Vector3(x, heightAt(x, z) + 0.14, z));
    }
  }
  return new TubeGeometry(new CatmullRomCurve3(points), points.length * 2, width, 4);
}

/** Cây rừng và cây bụi. */
function trees() {
  const places: Matrix4[] = [];
  const { minX, maxX, minZ, maxZ } = bounds;
  for (let count = 0; count < 14000; count++) {
    const x = minX + noise(count, 1) * (maxX - minX);
    const z = minZ + noise(2, count) * (maxZ - minZ);
    if (elevationAt(x, z) <= FOOT) continue;
    if (Math.hypot(x - flagpole.x, z - flagpole.z) < flagpole.radius + 0.6) continue;
    if (Math.hypot((x - lake.x) / lake.radiusX, (z - lake.z) / lake.radiusZ) < 1.2) continue;
    if (Math.hypot(x - orphanRock.x, z - orphanRock.z) < 2.6) continue;
    // Giếng Tiền có rừng riêng (`giengTienTrees`).
    if (fromCrater(x, z).reach < crater.radius + 2.6) continue;
    const wooded = x < THOI_LOI_WEST || isWooded(x, z);
    // Ngoài rừng chỉ lác đác cây bụi thấp.
    if (!wooded && noise(count, count) > 0.25) continue;
    const size = wooded ? 0.14 + noise(count, 3) * 0.18 : 0.07 + noise(count, 3) * 0.08;
    places.push(
      new Matrix4()
        .makeScale(size, wooded ? size : size * 0.55, size)
        .setPosition(x, heightAt(x, z) + 0.08, z),
    );
  }
  return [...places, ...giengTienTrees()];
}

/** Mặt phẳng nằm ngang theo đường viền (x, z). */
function sheet(shore: [number, number][]) {
  const shape = new Shape();
  shore.forEach(([x, z], index) => {
    if (index) shape.lineTo(x, -z);
    else shape.moveTo(x, -z);
  });
  return new ShapeGeometry(shape).rotateX(-Math.PI / 2);
}

/** Dựng núi theo toạ độ của đảo; cây trả riêng để đảo vẽ chung một lần. */
export function createThoiLoi(mesh: AddMesh) {
  const group = new Group();

  for (const [color, geometry] of body()) mesh(group, geometry, color);

  // Cỏ xanh quanh hồ, bờ đất, mặt hồ và đập thẳng.
  const water = lake.level * RISE;
  mesh(group, sheet(lakeShore(1.15)), 'grass', 0, water - 0.06);
  mesh(group, sheet(lakeShore(1.07)), 'soil', 0, water - 0.03);
  mesh(group, sheet(lakeShore()), 'pond', 0, water);
  const [dirX, dirZ] = [Math.sin(lake.damAngle), Math.cos(lake.damAngle)];
  const dam = mesh(
    group,
    new BoxGeometry(lake.radiusX * 1.3, 0.3, 0.3),
    'concrete',
    lake.x + dirX * (lake.damDistance + 0.15),
    water + 0.05,
    lake.z + dirZ * (lake.damDistance + 0.15),
  );
  dam.rotation.y = lake.damAngle;

  // Cụm nhà ở lòng chảo cổ phía bắc hồ.
  for (const [x, z] of [
    [51.6, -34.6],
    [52.8, -34.1],
    [52.2, -33.3],
  ] as const) {
    const y = heightAt(x, z);
    mesh(group, new BoxGeometry(0.7, 0.4, 0.45), 'white', x, y + 0.2, z);
    const roof = new ConeGeometry(0.55, 0.26, 4).rotateY(Math.PI / 4);
    mesh(group, roof, 'roof', x, y + 0.53, z);
  }

  mesh(group, road(giengTienPath, 0.07), 'sand');

  // Đường từ phía đông men sườn bắc tới cột cờ, và nhánh lên hồ; vị trí ước lượng theo ảnh vệ tinh.
  for (const stops of [
    [
      [61, -30.5],
      [58.5, -34.5],
      [55.5, -37.5],
      [52.5, -38.6],
      [flagpole.x, flagpole.z],
      [46.5, -40],
      [44.5, -40.6],
    ],
    [
      [flagpole.x, flagpole.z],
      [50.8, -36.5],
      [49.8, -33],
      [50.2, -29.5],
      [50.8, -26],
    ],
  ] as [number, number][][]) {
    mesh(group, road(stops), 'sand');
  }

  // Cây trồng dọc đường gần cột cờ.
  const roadside = [
    [55.4, -36.9],
    [54, -37.5],
    [52.6, -37.9],
    [51.4, -38.2],
    [47.8, -39.2],
  ].map(([x, z]) => ({ x: x!, y: heightAt(x!, z!), z: z! }));
  group.add(createWindbreak(mesh, roadside));

  group.add(createThoiLoiFlagpole(mesh));
  group.add(createOrphanRock(mesh));

  return { group, trees: trees() };
}
