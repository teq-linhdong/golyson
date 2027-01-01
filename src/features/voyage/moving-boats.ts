/** Vài tàu cá chạy chậm ngoài khơi: cờ bay phấp phới, kéo theo vệt nước. */

import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DataTexture,
  DoubleSide,
  Group,
  LinearFilter,
  Mesh,
  MeshBasicMaterial,
  RepeatWrapping,
} from 'three';

import { addFishingBoat } from './fishing-boat';
import { createFishingFlags } from './fishing-flags';
import { foamPattern } from './foam-texture';
import { mergeStatic } from './merge-static';
import { BOAT_SPEED, boatAt, boatLoops } from './moving-boats-layout';
import type { AddMesh, SceneColors } from './scene';
import { SHIP_SCALE } from './ship-scale';

const SEGMENTS = 24;
/** Chiều dài vệt nước, quãng từ tâm tàu tới đuôi, và cạnh một ô ảnh bọt. */
const WAKE_LENGTH = 8;
const STERN = 1.1;
const TILE = 1.6;
const ACROSS = [-1, 0, 1];

export function createMovingBoats(mesh: AddMesh, colors: SceneColors) {
  const group = new Group();

  const vessels = boatLoops.map((loop) => {
    const boat = new Group();
    addFishingBoat(mesh, boat, 0, 0, 0, SHIP_SCALE, loop.livery);
    mergeStatic(boat);
    const flags = createFishingFlags(boat, colors, 'running');
    boat.add(flags.flags);
    group.add(boat);
    return { loop, boat, flags };
  });

  // Vệt nước của cả đoàn nằm chung một khối.
  const rows = SEGMENTS + 1;
  const count = boatLoops.length * rows * ACROSS.length;
  const positions = new BufferAttribute(new Float32Array(count * 3), 3);
  const tints = new BufferAttribute(new Float32Array(count * 4), 4);
  const uvs = new BufferAttribute(new Float32Array(count * 2), 2);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', positions);
  geometry.setAttribute('color', tints);
  geometry.setAttribute('uv', uvs);
  const indices: number[] = [];
  boatLoops.forEach((_, boat) => {
    for (let row = 0; row < SEGMENTS; row++) {
      for (let column = 0; column < ACROSS.length - 1; column++) {
        const a = (boat * rows + row) * ACROSS.length + column;
        const b = a + ACROSS.length;
        indices.push(a, b, b + 1, a, b + 1, a + 1);
      }
    }
  });
  geometry.setIndex(indices);

  const map = new DataTexture(foamPattern(64), 64, 64);
  map.wrapS = map.wrapT = RepeatWrapping;
  map.magFilter = map.minFilter = LinearFilter;
  map.needsUpdate = true;
  const material = new MeshBasicMaterial({
    map,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
  });
  const wake = new Mesh(geometry, material);
  wake.frustumCulled = false;
  group.add(wake);
  const foam = new Color(colors.foam);

  function update(time: number, waveHeight: (x: number, z: number, time: number) => number) {
    vessels.forEach(({ loop, boat, flags }, index) => {
      const { x, z, turn } = boatAt(loop, time);
      boat.position.set(x, waveHeight(x, z, time) * 0.7, z);
      boat.rotation.set(Math.sin(time * 1.5 + index) * 0.03, turn, 0, 'YXZ');
      flags.wave(time);

      for (let row = 0; row < rows; row++) {
        const age = row / SEGMENTS;
        const back = STERN + age * WAKE_LENGTH;
        const point = boatAt(loop, time, back);
        const half = 0.3 + age * 1.2;
        ACROSS.forEach((across, column) => {
          const vertex = (index * rows + row) * ACROSS.length + column;
          const px = point.x + Math.sin(point.turn) * across * half;
          const pz = point.z + Math.cos(point.turn) * across * half;
          positions.setXYZ(vertex, px, waveHeight(px, pz, time) + 0.1, pz);
          // Ruột đậm hơn mép, càng xa đuôi càng tan.
          const alpha = (across ? 0.7 : 1) * (1 - age) ** 0.7 * 1.8;
          tints.setXYZW(vertex, foam.r, foam.g, foam.b, alpha);
          // Ảnh bọt neo theo quãng đường nên đứng yên trên mặt nước khi tàu chạy qua.
          uvs.setXY(vertex, (across * half) / TILE, (time * BOAT_SPEED - back) / TILE);
        });
      }
    });
    positions.needsUpdate = true;
    tints.needsUpdate = true;
    uvs.needsUpdate = true;
  }

  function dispose() {
    for (const { flags } of vessels) flags.dispose();
    material.dispose();
    map.dispose();
  }

  return { group, update, dispose };
}
