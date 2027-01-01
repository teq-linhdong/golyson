/**
 * Cờ trên tàu cá, lay chậm và nhẹ vì tàu đang neo. Có hàng chục lá nên gộp hết vào một khối và
 * cho uốn bằng shader: một lần vẽ, mỗi khung hình chỉ đổi biến thời gian.
 */

import {
  BufferGeometry,
  Color,
  DataTexture,
  DoubleSide,
  Float32BufferAttribute,
  LinearFilter,
  Mesh,
  MeshLambertMaterial,
  Object3D,
  PlaneGeometry,
  SRGBColorSpace,
  Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

import type { SceneColors } from './scene';
import { flagPixels } from './waving-flag-layout';

const PIXELS = 32;

/** Đánh dấu chỗ một lá cờ rộng `width`, (x, y, z) là tâm cờ như `addFlag`; cột ở phía +x. */
export function markFlag(parent: Object3D, width: number, x: number, y: number, z: number) {
  const mark = new Object3D();
  mark.position.set(x + width / 2, y, z);
  mark.userData.flagWidth = width;
  parent.add(mark);
}

/**
 * Lưới một lá cờ trong toạ độ cảnh. Mỗi đỉnh nhớ khoảng cách tới cột (`along`, 0 đến 1), hướng
 * lắc ngang (`sway`), hướng nhấp nhô (`lift`) theo cỡ lá cờ, và pha riêng để các cờ không bay đều.
 */
function flagGeometry(mark: Object3D, phase: number) {
  const width = mark.userData.flagWidth as number;
  const plane = new PlaneGeometry(width, (width * 2) / 3, 8, 2).translate(-width / 2, 0, 0);
  const positions = plane.attributes.position!;
  const along = Array.from({ length: positions.count }, (_, i) => -positions.getX(i) / width);
  const sway = new Vector3().setFromMatrixColumn(mark.matrixWorld, 2).multiplyScalar(width);
  const lift = new Vector3().setFromMatrixColumn(mark.matrixWorld, 1).multiplyScalar(width);
  const repeat = (value: number[]) => along.flatMap(() => value);

  plane.setAttribute('along', new Float32BufferAttribute(along, 1));
  plane.setAttribute('sway', new Float32BufferAttribute(repeat(sway.toArray()), 3));
  plane.setAttribute('lift', new Float32BufferAttribute(repeat(lift.toArray()), 3));
  plane.setAttribute('phase', new Float32BufferAttribute(repeat([phase]), 1));
  return plane.applyMatrix4(mark.matrixWorld);
}

/** Gom mọi chỗ đã đánh dấu dưới `root` thành một khối, đặt thẳng vào cảnh. */
export function createFishingFlags(root: Object3D, colors: SceneColors) {
  root.updateMatrixWorld(true);
  const marks: Object3D[] = [];
  root.traverse((object) => {
    if (object.userData.flagWidth) marks.push(object);
  });
  const parts = marks.map((mark, index) => flagGeometry(mark, index * 2.4));
  const geometry: BufferGeometry = mergeGeometries(parts);
  for (const part of parts) part.dispose();

  const map = new DataTexture(
    flagPixels(PIXELS, new Color(colors.roof).getHex(), new Color(colors.sun).getHex()),
    (PIXELS * 3) / 2,
    PIXELS,
  );
  map.colorSpace = SRGBColorSpace;
  map.magFilter = map.minFilter = LinearFilter;
  map.needsUpdate = true;

  const clock = { value: 0 };
  // Tô phẳng từng mặt nên nắng đổi theo nếp uốn mà không phải tính lại pháp tuyến.
  const material = new MeshLambertMaterial({ map, side: DoubleSide, flatShading: true });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.clock = clock;
    shader.vertexShader = `
      attribute float along;
      attribute vec3 sway;
      attribute vec3 lift;
      attribute float phase;
      uniform float clock;
      ${shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        transformed += sway * sin(along * 5.0 - clock * 2.8 + phase) * 0.12 * along;
        transformed += lift * sin(along * 4.0 - clock * 2.0 + phase) * 0.05 * along;`,
      )}`;
  };

  const flags = new Mesh(geometry, material);

  function wave(time: number) {
    clock.value = time;
  }

  function dispose() {
    material.dispose();
    map.dispose();
  }

  return { flags, wave, dispose };
}
