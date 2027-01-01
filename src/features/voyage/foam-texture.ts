/** Ảnh bọt nước sinh bằng code: trắng, độ đục nằm ở kênh alpha. Không dùng ảnh ngoài. */

function random(x: number, y: number) {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Nhiễu lặp khít: `u`, `v` từ 0 đến 1 chia thành `cells` ô mỗi chiều. */
function noise(u: number, v: number, cells: number) {
  const x = u * cells;
  const y = v * cells;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const at = (dx: number, dy: number) => random((x0 + dx) % cells, (y0 + dy) % cells);
  const tx = smooth(x - x0);
  const ty = smooth(y - y0);
  const top = at(0, 0) + (at(1, 0) - at(0, 0)) * tx;
  const bottom = at(0, 1) + (at(1, 1) - at(0, 1)) * tx;
  return top + (bottom - top) * ty;
}

const fractal = (u: number, v: number) =>
  noise(u, v, 6) * 0.5 + noise(u, v, 14) * 0.3 + noise(u, v, 34) * 0.2;

function image(size: number, alpha: (u: number, v: number) => number) {
  const data = new Uint8Array(size * size * 4).fill(255);
  for (let row = 0; row < size; row++) {
    for (let column = 0; column < size; column++) {
      data[(row * size + column) * 4 + 3] = Math.round(
        clamp(alpha(column / size, row / size)) * 255,
      );
    }
  }
  return data;
}

/** Mảng bọt loang lổ, ghép liền mép được để trải dài trên mặt nước. */
export function foamPattern(size: number) {
  return image(size, (u, v) => {
    const value = fractal(u, v);
    return clamp((value - 0.4) * 4) * 0.9 + value * 0.2;
  });
}

/** Một cụm bụi nước: đậm ở giữa, mép tan và lỗ chỗ. */
export function foamPuff(size: number) {
  return image(size, (u, v) => {
    const fade = clamp(1 - Math.hypot(u - 0.5, v - 0.5) * 2);
    return smooth(fade) * (0.35 + fractal(u, v) * 1.5);
  });
}
