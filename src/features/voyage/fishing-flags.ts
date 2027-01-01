/**
 * Cờ trên tàu cá: neo thì lay chậm, nhẹ; đang chạy thì phấp phới. Có hàng chục lá nên gộp hết vào một khối và
 * cho uốn bằng shader: một lần vẽ, mỗi khung hình chỉ đổi biến thời gian.
 */

import {
  BufferGeometry,
  Color,
  DataTexture,
  DoubleSide,
  Float32BufferAttribute,
  LinearFilter,
  Matrix4,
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

/** Nhịp bay: độ lắc ngang, độ nhấp nhô (theo bề rộng cờ) và tốc độ sóng chạy trên vải. */
const winds = {
  anchored: { sway: 0.12, lift: 0.05, rate: 2.8 },
  running: { sway: 0.24, lift: 0.13, rate: 11 },
};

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
function flagGeometry(mark: Object3D, toRoot: Matrix4, phase: number) {
  const placed = toRoot.clone().multiply(mark.matrixWorld);
  const width = mark.userData.flagWidth as number;
  const plane = new PlaneGeometry(width, (width * 2) / 3, 8, 2).translate(-width / 2, 0, 0);
  const positions = plane.attributes.position!;
  const along = Array.from({ length: positions.count }, (_, i) => -positions.getX(i) / width);
  const sway = new Vector3().setFromMatrixColumn(placed, 2).multiplyScalar(width);
  const lift = new Vector3().setFromMatrixColumn(placed, 1).multiplyScalar(width);
  const repeat = (value: number[]) => along.flatMap(() => value);

  plane.setAttribute('along', new Float32BufferAttribute(along, 1));
  plane.setAttribute('sway', new Float32BufferAttribute(repeat(sway.toArray()), 3));
  plane.setAttribute('lift', new Float32BufferAttribute(repeat(lift.toArray()), 3));
  plane.setAttribute('phase', new Float32BufferAttribute(repeat([phase]), 1));
  return plane.applyMatrix4(placed);
}

/**
 * Gom mọi chỗ đã đánh dấu dưới `root` thành một khối, toạ độ tính theo `root` để gắn làm con của
 * nó. Dấu đã gom thì gỡ đi, lần gom sau không lấy lại.
 */
export function createFishingFlags(
  root: Object3D,
  colors: SceneColors,
  wind: keyof typeof winds = 'anchored',
) {
  root.updateMatrixWorld(true);
  const marks: Object3D[] = [];
  root.traverse((object) => {
    if (object.userData.flagWidth) marks.push(object);
  });
  const toRoot = root.matrixWorld.clone().invert();
  const parts = marks.map((mark, index) => flagGeometry(mark, toRoot, index * 2.4));
  for (const mark of marks) mark.removeFromParent();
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
  const { sway, lift, rate } = winds[wind];
  const gust = { value: new Vector3(sway, lift, rate) };
  // Tô phẳng từng mặt nên nắng đổi theo nếp uốn mà không phải tính lại pháp tuyến.
  const material = new MeshLambertMaterial({ map, side: DoubleSide, flatShading: true });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.clock = clock;
    shader.uniforms.gust = gust;
    shader.vertexShader = `
      attribute float along;
      attribute vec3 sway;
      attribute vec3 lift;
      attribute float phase;
      uniform float clock;
      uniform vec3 gust;
      ${shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        transformed += sway * sin(along * 5.0 - clock * gust.z + phase) * gust.x * along;
        transformed += lift * sin(along * 4.0 - clock * gust.z * 0.7 + phase) * gust.y * along;`,
      )}`;
  };

  const flags = new Mesh(geometry, material);
  flags.userData.isFlag = true;

  function wave(time: number) {
    clock.value = time;
  }

  function dispose() {
    material.dispose();
    map.dispose();
  }

  return { flags, wave, dispose };
}
