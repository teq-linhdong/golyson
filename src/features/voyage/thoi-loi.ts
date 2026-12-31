/**
 * Núi Thới Lới dựng theo ảnh do chủ dự án cung cấp: miệng rộng lệch tây nam, hồ có đập, rừng phủ
 * vách trong, sườn khô nhiều khe, vai núi đông bắc có nhà, vách đá phía biển, đường và cột cờ.
 */

import {
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  ConeGeometry,
  CylinderGeometry,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  Matrix4,
  Shape,
  ShapeGeometry,
  TubeGeometry,
  Vector3,
} from 'three';

import { addFlag } from './flag';
import { noise } from './geometry';
import type { AddMesh, SceneColors } from './scene';
import {
  away,
  bowl,
  cliffness,
  crater,
  flank,
  FLOOR,
  FLOOR_EDGE,
  lake,
  lakeShore,
  onFlank,
  onWall,
  type Point,
} from './thoi-loi-layout';

const SEGMENTS = 64;
const TURN = Math.PI * 2;

/** Mảng đá nhô trên sườn nam, nhìn thấy từ thị trấn. */
const isScarp = (angle: number) => away(angle, 0.15) < 0.5;

/** Sườn tây và nam còn nhiều rừng; sườn đông bắc khô, ít cây. */
const isWooded = (angle: number) => away(angle, Math.PI * 1.85) < 1.7;

/** Màu từng dải sườn ngoài, đếm từ chân lên. */
function flankTone(band: number, angle: number, index: number): keyof SceneColors {
  // Gộp ba ô liền nhau thành một mảng, để màu khỏi thành sọc.
  const patch = noise(Math.floor(index / 3), band + 1);
  if (band === 0) {
    if (cliffness(angle) <= 0.5) return 'forest';
    return patch > 0.6 ? 'soil' : 'crag';
  }
  if (band === 1) {
    if (isWooded(angle)) return patch < 0.75 ? 'forest' : 'grass';
    return patch < 0.2 ? 'grass' : 'scrub';
  }
  if (band === 2 && isScarp(angle)) return 'crag';
  return patch < (isWooded(angle) ? 0.3 : 0.12) ? 'grass' : 'scrub';
}

/** Màu từng dải trong lòng miệng, đếm từ vành xuống. */
const bowlTones = ['scrub', 'forest', 'grass'] as const;

/** Thân núi, tách thành một khối cho mỗi màu. */
function body() {
  const faces = new Map<keyof SceneColors, number[]>();
  const add = (color: keyof SceneColors, ...points: Point[]) => {
    const list = faces.get(color) ?? [];
    faces.set(color, list);
    for (const { x, y, z } of points) list.push(x, y, z);
  };
  for (let index = 0; index < SEGMENTS; index++) {
    const from = (index / SEGMENTS) * TURN;
    const to = ((index + 1) / SEGMENTS) * TURN;
    const middle = (from + to) / 2;
    const [left, right] = [flank(from), flank(to)];
    for (let band = 0; band < left.length - 1; band++) {
      const color = flankTone(band, middle, index);
      add(color, left[band]!, right[band]!, left[band + 1]!);
      add(color, right[band]!, right[band + 1]!, left[band + 1]!);
    }
    const [inner, next] = [bowl(from), bowl(to)];
    bowlTones.forEach((color, band) => {
      add(color, inner[band]!, next[band]!, inner[band + 1]!);
      // Ở vòng trong cùng hai điểm tâm trùng nhau nên chỉ còn một tam giác.
      if (band < bowlTones.length - 1) add(color, next[band]!, next[band + 1]!, inner[band + 1]!);
    });
  }
  return [...faces].map(([color, points]) => {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
    geometry.computeVertexNormals();
    return [color, geometry] as const;
  });
}

/** Đường bám sườn ngoài đi qua các mốc (góc theo π, độ cao 0–1 từ chân tới vành). */
function road(stops: [number, number][]) {
  const points: Vector3[] = [];
  for (let index = 1; index < stops.length; index++) {
    const [fromAngle, fromClimb] = stops[index - 1]!;
    const [toAngle, toClimb] = stops[index]!;
    for (let step = index === 1 ? 0 : 1; step <= 8; step++) {
      const mix = step / 8;
      const { x, y, z } = onFlank(
        (fromAngle + (toAngle - fromAngle) * mix) * Math.PI,
        fromClimb + (toClimb - fromClimb) * mix,
      );
      points.push(new Vector3(x, y + 0.14, z));
    }
  }
  return new TubeGeometry(new CatmullRomCurve3(points), points.length * 2, 0.11, 4);
}

/** Cây: rừng dày trên vách trong, thêm ở chân và sườn tây nam. */
function trees(x: number, y: number, z: number) {
  const places: Matrix4[] = [];
  const plant = (spot: Point, size: number) =>
    places.push(
      new Matrix4()
        .makeScale(size, size, size)
        .setPosition(x + spot.x, y + spot.y + 0.08, z + spot.z),
    );
  for (let count = 0; count < 420; count++) {
    const angle = noise(count, 5) * TURN;
    const reach = FLOOR_EDGE + noise(6, count) * (0.95 - FLOOR_EDGE);
    plant(onWall(angle, reach), 0.14 + noise(count, 8) * 0.16);
  }
  for (let count = 0; count < 620; count++) {
    const angle = noise(count, 1) * TURN;
    const climb = noise(2, count) * 0.7;
    if (cliffness(angle) > 0.3 && climb < 0.2) continue;
    if (isScarp(angle) && climb > 0.45) continue;
    // Sườn khô chỉ lác đác cây.
    if (!isWooded(angle) && noise(count, count) > 0.15) continue;
    plant(onFlank(angle, climb), 0.16 + noise(count, 3) * 0.22);
  }
  return places;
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

/** Dựng núi có tâm chân tại (x, y, z); cây trả riêng để đảo vẽ chung một lần. */
export function createThoiLoi(mesh: AddMesh, x: number, y: number, z: number) {
  const group = new Group();
  group.position.set(x, y, z);

  for (const [color, geometry] of body()) mesh(group, geometry, color);

  // Gờ đá nằm ngang gần đỉnh sườn nam.
  for (const [angle, size] of [
    [-0.15, 0.8],
    [0.05, 1.1],
    [0.27, 1],
    [0.48, 0.7],
  ] as const) {
    const spot = onFlank(angle, 0.8);
    const ledge = new IcosahedronGeometry(size, 0).scale(1.3, 0.5, 0.6).rotateY(angle);
    mesh(group, ledge, 'crag', spot.x, spot.y, spot.z);
  }

  // Bờ đất và mặt hồ.
  mesh(group, sheet(lakeShore(1.08)), 'soil', 0, FLOOR + 0.03);
  mesh(group, sheet(lakeShore()), 'pond', 0, FLOOR + 0.06);

  // Đập thẳng chắn hồ.
  const [dirX, dirZ] = [Math.sin(lake.damAngle), Math.cos(lake.damAngle)];
  const dam = mesh(
    group,
    new BoxGeometry(5.6, 0.3, 0.3),
    'concrete',
    crater.x + dirX * (lake.damDistance + 0.15),
    FLOOR + 0.15,
    crater.z + dirZ * (lake.damDistance + 0.15),
  );
  dam.rotation.y = lake.damAngle;

  // Cụm nhà trên vai núi đông bắc.
  for (const [angle, climb] of [
    [0.66, 0.62],
    [0.71, 0.62],
    [0.69, 0.5],
  ] as const) {
    const spot = onFlank(Math.PI * angle, climb);
    mesh(group, new BoxGeometry(0.7, 0.4, 0.45), 'white', spot.x, spot.y + 0.2, spot.z);
    const roof = new ConeGeometry(0.55, 0.26, 4).rotateY(Math.PI / 4);
    mesh(group, roof, 'roof', spot.x, spot.y + 0.53, spot.z);
  }

  // Đường từ chân núi phía tây vòng sườn bắc, ngoặt ở vai đông bắc rồi lên vành đông.
  for (const stops of [
    [
      [1.5, 0.05],
      [1.3, 0.4],
      [1.05, 0.55],
      [0.85, 0.3],
      [0.68, 0.25],
      [0.55, 0.45],
      [0.45, 0.75],
      [0.4, 1],
    ],
    [
      [0.85, 0.3],
      [0.8, 0.55],
      [0.68, 0.62],
    ],
    [
      [0.1, 1],
      [0.8, 1],
    ],
  ] as [number, number][][]) {
    mesh(group, road(stops), 'sand');
  }

  // Cột cờ trên mỏm vành tây nam, phóng to để nhìn thấy.
  const top = onFlank(Math.PI * 1.75, 1);
  mesh(group, new BoxGeometry(0.9, 0.2, 0.9), 'concrete', top.x, top.y + 0.1, top.z);
  mesh(group, new CylinderGeometry(0.06, 0.08, 2.6, 6), 'white', top.x, top.y + 1.4, top.z);
  addFlag(mesh, group, 1.2, top.x + 0.65, top.y + 2.3, top.z);

  return { group, trees: trees(x, y, z) };
}
