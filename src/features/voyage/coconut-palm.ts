/** Cây dừa: thân cong nghiêng ra biển, tàu lá dài rủ xuống, có chùm quả dưới ngọn. */

import {
  BufferGeometry,
  CylinderGeometry,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  Quaternion,
  Vector3,
} from 'three';

import type { PalmSpot } from './coconut-layout';
import { noise } from './geometry';
import type { AddMesh } from './scene';

const UP = new Vector3(0, 1, 0);
const TRUNK_PARTS = 4;
const FRONDS = 14;
/** Ba tầng lá xen nhau: ngọn non vồng cao, lá giữa và lá già rủ dần; đầu lá nào cũng chúc xuống. */
const TIERS = [
  { rise: 0.44, droop: 0.75 },
  { rise: 0.26, droop: 0.83 },
  { rise: 0.085, droop: 0.87 },
];

/**
 * Một tàu lá chĩa theo +x: sống lá vồng lên rồi rủ xuống, hai mép thấp hơn sống. Vật liệu chỉ vẽ
 * một mặt nên mỗi tam giác được thêm cả chiều ngược.
 */
function frondGeometry(length: number, rise: number, droop: number) {
  const points: number[] = [];
  const triangle = (a: Vector3, b: Vector3, c: Vector3) => {
    for (const point of [a, b, c, a, c, b]) points.push(point.x, point.y, point.z);
  };
  const rib = (t: number) => new Vector3(length * t, rise * t - droop * t * t, 0);
  const edge = (t: number, side: number) => {
    const width = Math.sin(Math.PI * Math.min(0.95, 0.12 + t * 0.88)) * length * 0.15;
    return rib(t).add(new Vector3(0, -width * 0.8, side * width));
  };
  const steps = 5;
  for (let step = 0; step < steps; step++) {
    const [from, to] = [step / steps, (step + 1) / steps];
    for (const side of [-1, 1]) {
      triangle(rib(from), edge(from, side), rib(to));
      triangle(edge(from, side), edge(to, side), rib(to));
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
  geometry.computeVertexNormals();
  return geometry;
}

/** `ground` là mặt đất; gốc chôn sâu `sink` để không hở ở mép bờ thấp hơn. */
export function createCoconutPalms(mesh: AddMesh, spots: PalmSpot[], ground: number, sink: number) {
  const group = new Group();
  spots.forEach(({ x, z, height, heading }, index) => {
    const lean = height * (0.25 + noise(index, 5) * 0.3);
    // Thân: nghiêng nhiều ở gốc rồi vươn thẳng dần lên.
    const trunk = (t: number) => {
      const out = lean * (1.6 * t - 0.6 * t * t);
      return new Vector3(
        x + Math.cos(heading) * out,
        ground - sink + (height + sink) * t,
        z + Math.sin(heading) * out,
      );
    };
    for (let part = 0; part < TRUNK_PARTS; part++) {
      const [from, to] = [trunk(part / TRUNK_PARTS), trunk((part + 1) / TRUNK_PARTS)];
      const axis = to.clone().sub(from);
      const radius = 0.095 - part * 0.012;
      const middle = from.clone().add(to).multiplyScalar(0.5);
      mesh(
        group,
        new CylinderGeometry(radius - 0.01, radius, axis.length() * 1.05, 5),
        'wood',
        middle.x,
        middle.y,
        middle.z,
      ).quaternion.copy(new Quaternion().setFromUnitVectors(UP, axis.normalize()));
    }

    const top = trunk(1);
    for (let leaf = 0; leaf < FRONDS; leaf++) {
      const { rise, droop } = TIERS[leaf % TIERS.length]!;
      const length = 0.54 + noise(index, leaf) * 0.17;
      const frond = frondGeometry(length, rise, droop).rotateY(
        (leaf / FRONDS) * Math.PI * 2 + noise(leaf, index) * 0.4,
      );
      mesh(group, frond, leaf % 3 ? 'grass' : 'forest', top.x, top.y, top.z);
    }
    for (let nut = 0; nut < 3; nut++) {
      const angle = (nut / 3) * Math.PI * 2;
      mesh(
        group,
        new IcosahedronGeometry(0.065, 0),
        'straw',
        top.x + Math.cos(angle) * 0.08,
        top.y - 0.08,
        top.z + Math.sin(angle) * 0.08,
      );
    }
  });
  return group;
}
