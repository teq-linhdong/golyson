/**
 * Nhà dân theo ảnh làng chài do chủ dự án cung cấp: nhà thấp mái ngói hai dốc, đầu hồi cùng màu
 * tường, cửa gỗ giữa hai cửa sổ, xen vài nhà hai tầng và nhà mái bằng. Cỡ ước lượng.
 */

import {
  BoxGeometry,
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  type Material,
  Matrix4,
  Vector3,
} from 'three';

import { noise } from './geometry';
import type { SceneColors } from './scene';

type Color = keyof SceneColors;
type Palette = { walls: readonly Color[]; roofs: readonly Color[] };

/** Ngói đỏ cam, tường vàng, kem, trắng, thỉnh thoảng xanh nhạt. */
export const TILE_VILLAGE: Palette = {
  walls: ['white', 'sand', 'sun', 'white', 'sand', 'sky'],
  roofs: ['orange', 'tile', 'orange', 'roof', 'tile', 'orange'],
};

/** Làng Đảo Bé sơn tông xanh. */
export const BLUE_VILLAGE: Palette = {
  walls: ['white', 'sky', 'white', 'sky'],
  roofs: ['hull', 'azure', 'hull', 'hull', 'azure'],
};

/** Dáng một căn nhà tại chỗ (x, z), cố định theo vị trí. `turn` quay quanh trục đứng. */
export function houseAt(x: number, z: number, palette: Palette) {
  const pick = (colors: readonly Color[], seed: number) =>
    colors[Math.floor(seed * colors.length)]!;
  const isTwoStorey = noise(x + 3, z) > 0.85;
  return {
    turn: (noise(x, z + 5) > 0.72 ? Math.PI / 2 : 0) + (noise(z, x + 7) - 0.5) * 0.16,
    length: 0.82 + noise(x + 1, z) * 0.2,
    depth: 0.6 + noise(x, z + 1) * 0.12,
    height: (0.3 + noise(x, z) * 0.14) * (isTwoStorey ? 1.8 : 1),
    hasFlatRoof: noise(z + 9, x) > 0.88,
    wall: pick(palette.walls, noise(x + 11, z)),
    roof: pick(palette.roofs, noise(x, z + 13)),
  };
}

/** Khối tam giác dựng từ các đỉnh, ngược chiều kim đồng hồ nhìn từ ngoài. */
function solid(points: number[][]) {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(points.flat(), 3));
  geometry.computeVertexNormals();
  return geometry;
}

// Mái hai dốc cỡ đơn vị, sống mái chạy theo trục x: hai mặt dốc và hai đầu hồi tách riêng.
const [a, b, c, d] = [
  [-0.5, 0, 0.5],
  [0.5, 0, 0.5],
  [0.5, 0, -0.5],
  [-0.5, 0, -0.5],
];
const [west, east] = [
  [-0.5, 1, 0],
  [0.5, 1, 0],
];
const slopes = () => solid([a!, b!, east!, a!, east!, west!, c!, d!, west!, c!, west!, east!]);
const gables = () => solid([b!, c!, east!, d!, a!, west!]);

/** Vẽ cả làng bằng vài khối nhân bản, mỗi màu một lần gọi. */
export function createHouses(
  spots: { x: number; z: number }[],
  ground: number,
  palette: Palette,
  material: (color: Color) => Material,
) {
  const shapes = { box: new BoxGeometry(1, 1, 1), slopes: slopes(), gables: gables() };
  const parts = new Map<string, { shape: keyof typeof shapes; color: Color; places: Matrix4[] }>();

  spots.forEach(({ x, z }) => {
    const house = houseAt(x, z, palette);
    const { length, depth, height, wall, roof } = house;
    const base = new Matrix4().makeRotationY(house.turn).setPosition(x, ground, z);
    function add(
      shape: keyof typeof shapes,
      color: Color,
      [px, py, pz]: [number, number, number],
      [sx, sy, sz]: [number, number, number],
    ) {
      const key = `${shape}-${color}`;
      const part = parts.get(key) ?? { shape, color, places: [] };
      const local = new Matrix4().makeScale(sx, sy, sz).setPosition(new Vector3(px, py, pz));
      part.places.push(base.clone().multiply(local));
      parts.set(key, part);
    }

    add('box', wall, [0, height / 2, 0], [length, height, depth]);
    if (house.hasFlatRoof) {
      add('box', 'concrete', [0, height + 0.03, 0], [length + 0.08, 0.06, depth + 0.08]);
    } else {
      add('slopes', roof, [0, height, 0], [length + 0.1, 0.26, depth + 0.14]);
      add('gables', wall, [0, height, 0], [length, 0.24, depth]);
      add('box', 'white', [0, height + 0.26, 0], [length + 0.1, 0.035, 0.05]);
    }
    const front = depth / 2 + 0.01;
    add('box', 'wood', [0, 0.11, front], [0.14, 0.22, 0.02]);
    for (const side of [-1, 1]) {
      add('box', 'glass', [side * length * 0.28, 0.16, front], [0.14, 0.12, 0.02]);
    }
  });

  const group = new Group();
  const meshes = [...parts.values()].map(({ shape, color, places }) => {
    const item = new InstancedMesh(shapes[shape], material(color), places.length);
    places.forEach((place, index) => item.setMatrixAt(index, place));
    group.add(item);
    return item;
  });
  return { group, meshes };
}
