/**
 * Sóng nước tung bọt trắng của tàu cao tốc: mảng nước trắng ôm mạn, các lớp bụi và giọt nước,
 * và dải bọt nằm lại trên mặt biển.
 */

import {
  BufferAttribute,
  BufferGeometry,
  type CatmullRomCurve3,
  Color,
  DataTexture,
  DoubleSide,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  MeshBasicMaterial,
  Points,
  PointsMaterial,
  RepeatWrapping,
  Vector3,
} from 'three';

import { foamPattern, foamPuff } from './foam-texture';
import {
  curtainHeight,
  dropletAt,
  sprays,
  TRAIL_PROFILE,
  trailAt,
  waterlineHalf,
} from './ship-wake-layout';

const SEGMENTS = 64;
/** Chỗ dải bọt bắt đầu (phía mũi) và chiều dài của nó, theo đơn vị của tàu chưa thu nhỏ. */
const TRAIL_START = 2.4;
const TRAIL_LENGTH = 24;
/** Cạnh một ô ảnh bọt trên mặt biển. */
const TILE = 2.2;
/** `PointsMaterial` vẽ hạt nhỏ hơn kích thước thật khoảng chừng này lần ở góc nhìn 50°. */
const POINT_SCALE = 2.1;
const UP = new Vector3(0, 1, 0);

const CURTAIN_COLUMNS = 48;
const CURTAIN_FROM = -3.8;
const CURTAIN_TO = 3;
/** Mặt cắt mảng nước ôm mạn, từ ngọn bắn lên xuống chân rồi loang ra mặt biển. */
const CURTAIN_PROFILE = [
  { out: 0.22, height: 1, alpha: 0.15 },
  { out: 0.2, height: 0.6, alpha: 1 },
  { out: 0.16, height: 0, alpha: 1.5 },
  { out: 0.85, height: 0, alpha: 0 },
];

function texture(data: Uint8Array, size: number) {
  const map = new DataTexture(data, size, size);
  map.wrapS = map.wrapT = RepeatWrapping;
  map.magFilter = LinearFilter;
  map.minFilter = LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

/** Lưới chữ nhật `rows` × `columns` đỉnh, mỗi đỉnh có màu kèm độ đục và toạ độ ảnh. */
function grid(rows: number, columns: number) {
  const count = rows * columns;
  const positions = new BufferAttribute(new Float32Array(count * 3), 3);
  const colors = new BufferAttribute(new Float32Array(count * 4), 4);
  const uvs = new BufferAttribute(new Float32Array(count * 2), 2);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', positions);
  geometry.setAttribute('color', colors);
  geometry.setAttribute('uv', uvs);
  const indices: number[] = [];
  for (let row = 0; row < rows - 1; row++) {
    for (let column = 0; column < columns - 1; column++) {
      const a = row * columns + column;
      const b = a + columns;
      indices.push(a, b, b + 1, a, b + 1, a + 1);
    }
  }
  geometry.setIndex(indices);
  return { geometry, positions, colors, uvs };
}

/**
 * `spray` gắn vào tàu nên nghiêng ngả và thu nhỏ theo tàu; `trail` đặt thẳng vào cảnh vì nằm lại
 * trên đường tàu đã đi qua.
 */
export function createShipWake(color: string, scale: number) {
  const tint = new Color(color);
  const pattern = texture(foamPattern(128), 128);
  const puff = texture(foamPuff(64), 64);
  const sheet = new MeshBasicMaterial({
    map: pattern,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    forceSinglePass: true,
  });

  const spray = new Group();

  // Mảng nước trắng hai bên mạn.
  const curtains = [-1, 1].map((side) => {
    const curtain = grid(CURTAIN_COLUMNS, CURTAIN_PROFILE.length);
    const mesh = new Mesh(curtain.geometry, sheet);
    mesh.frustumCulled = false;
    spray.add(mesh);
    return { ...curtain, side };
  });

  const layers = sprays.map(({ count, size }) => {
    const positions = new BufferAttribute(new Float32Array(count * 3), 3);
    const colors = new BufferAttribute(new Float32Array(count * 4), 4);
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', positions);
    geometry.setAttribute('color', colors);
    const material = new PointsMaterial({
      map: puff,
      size: size * scale * POINT_SCALE,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
    });
    const points = new Points(geometry, material);
    // Hạt di chuyển liên tục nên không cắt theo khối bao tính lúc đầu.
    points.frustumCulled = false;
    spray.add(points);
    return { geometry, positions, colors, material };
  });

  const across = TRAIL_PROFILE.length;
  const wake = grid(SEGMENTS + 1, across);
  const trail = new Mesh(wake.geometry, sheet);
  trail.frustumCulled = false;

  const point = new Vector3();
  const side = new Vector3();

  function updateCurtains(time: number, speed: number) {
    for (const curtain of curtains) {
      for (let column = 0; column < CURTAIN_COLUMNS; column++) {
        const x = CURTAIN_FROM + ((CURTAIN_TO - CURTAIN_FROM) * column) / (CURTAIN_COLUMNS - 1);
        // Ngọn nước nhấp nhô chạy từ mũi về đuôi.
        const flow = x + time * 4.5;
        const jitter = 1 + Math.sin(flow * 5) * 0.22 + Math.sin(flow * 11.3 + curtain.side) * 0.18;
        const height = curtainHeight(x) * jitter * speed;
        const strength = Math.min(1, (CURTAIN_TO - x) / 0.7) * speed;
        CURTAIN_PROFILE.forEach((ring, row) => {
          const vertex = column * CURTAIN_PROFILE.length + row;
          const z = waterlineHalf(x) + ring.out * (0.4 + curtainHeight(x));
          curtain.positions.setXYZ(vertex, x, 0.08 + ring.height * height, curtain.side * z);
          curtain.colors.setXYZW(vertex, tint.r, tint.g, tint.b, ring.alpha * strength);
          curtain.uvs.setXY(vertex, flow / 1.7, row * 0.22 + curtain.side * 0.3);
        });
      }
      curtain.positions.needsUpdate = true;
      curtain.colors.needsUpdate = true;
      curtain.uvs.needsUpdate = true;
    }
  }

  function updateLayers(time: number, speed: number) {
    layers.forEach(({ positions, colors }, layer) => {
      for (let index = 0; index < positions.count; index++) {
        const { x, y, z, alpha } = dropletAt(layer, index, time, speed);
        positions.setXYZ(index, x, y, z);
        colors.setXYZW(index, tint.r, tint.g, tint.b, alpha);
      }
      positions.needsUpdate = true;
      colors.needsUpdate = true;
    });
  }

  function update(
    curve: CatmullRomCurve3,
    { distance, speed }: { distance: number; speed: number },
    time: number,
    waveHeight: (x: number, z: number, time: number) => number,
  ) {
    spray.visible = trail.visible = speed > 0.02;
    if (!spray.visible) return;

    updateCurtains(time, speed);
    updateLayers(time, speed);

    const length = curve.getLength();
    for (let row = 0; row <= SEGMENTS; row++) {
      const age = row / SEGMENTS;
      const along = distance - ((age * TRAIL_LENGTH - TRAIL_START) * scale) / length;
      const { half, edge, core } = trailAt(age);
      const at = Math.min(1, Math.max(0, along));
      curve.getPointAt(at, point);
      curve.getTangentAt(at, side);
      // Gần bến thì mũi tàu vượt quá điểm cuối đường đi: kéo thẳng theo hướng ở đó.
      if (along > 1) point.addScaledVector(side, (along - 1) * length);
      side.cross(UP);
      TRAIL_PROFILE.forEach((ring, column) => {
        const vertex = row * across + column;
        const offset = ring.across * half * scale;
        const x = point.x + side.x * offset;
        const z = point.z + side.z * offset;
        wake.positions.setXYZ(vertex, x, waveHeight(x, z, time) + 0.1, z);
        // Đoạn đường tàu chưa đi qua thì không có bọt.
        const opacity = along > 0 ? Math.max(ring.edge * edge, ring.core * core) * speed : 0;
        wake.colors.setXYZW(vertex, tint.r, tint.g, tint.b, opacity);
        // Ảnh bọt neo theo quãng đường nên đứng yên trên mặt nước khi tàu chạy qua.
        wake.uvs.setXY(vertex, offset / TILE, (along * length) / TILE);
      });
    }
    wake.positions.needsUpdate = true;
    wake.colors.needsUpdate = true;
    wake.uvs.needsUpdate = true;
  }

  function dispose() {
    for (const { geometry, material } of layers) {
      geometry.dispose();
      material.dispose();
    }
    sheet.dispose();
    pattern.dispose();
    puff.dispose();
  }

  return { spray, trail, update, dispose };
}
