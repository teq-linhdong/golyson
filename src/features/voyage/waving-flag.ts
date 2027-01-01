/** Lá cờ đỏ sao vàng trên tàu và ca nô, bay phấp phới khi chạy. */

import {
  DataTexture,
  DoubleSide,
  LinearFilter,
  Mesh,
  MeshLambertMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  Color,
} from 'three';

import type { SceneColors } from './scene';
import { flagPixels, flagWave } from './waving-flag-layout';

const PIXELS = 64;
const COLUMNS = 16;
const ROWS = 4;

/**
 * Lá cờ rộng `width`, tỉ lệ 3:2, (x, y, z) là tâm lúc đứng yên như `addFlag`. Cột cờ ở mép phía
 * mũi (+x), đuôi cờ bay về sau.
 */
export function createWavingFlag(
  colors: SceneColors,
  width: number,
  x: number,
  y: number,
  z: number,
) {
  const height = (width * 2) / 3;
  const map = new DataTexture(
    flagPixels(PIXELS, new Color(colors.roof).getHex(), new Color(colors.sun).getHex()),
    (PIXELS * 3) / 2,
    PIXELS,
  );
  map.colorSpace = SRGBColorSpace;
  map.magFilter = map.minFilter = LinearFilter;
  map.needsUpdate = true;

  // Gốc của khối đặt ở cột cờ để tính độ uốn theo khoảng cách tới cột.
  const geometry = new PlaneGeometry(width, height, COLUMNS, ROWS).translate(-width / 2, 0, 0);
  const material = new MeshLambertMaterial({ map, side: DoubleSide });
  const flag = new Mesh(geometry, material);
  flag.position.set(x + width / 2, y, z);

  const positions = geometry.attributes.position!;
  const rest = Float32Array.from(positions.array);

  function wave(time: number, speed: number) {
    for (let index = 0; index < positions.count; index++) {
      const restX = rest[index * 3]!;
      const { side, lift } = flagWave(-restX / width, time, speed);
      positions.setXYZ(index, restX, rest[index * 3 + 1]! + lift * width, side * width);
    }
    positions.needsUpdate = true;
    geometry.computeVertexNormals();
  }

  function dispose() {
    material.dispose();
    map.dispose();
  }

  return { flag, wave, dispose };
}
