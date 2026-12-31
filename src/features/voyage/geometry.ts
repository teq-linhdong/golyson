/** Hàm hình học thuần dùng chung khi dựng đảo. */

/** Số giả ngẫu nhiên cố định theo vị trí, để lần nào dựng cũng giống nhau. */
export const noise = (a: number, b: number) =>
  Math.abs(Math.sin(a * 12.9898 + b * 78.233) * 43758.5) % 1;

export function isInPolygon(polygon: [number, number][], x: number, z: number) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, zi] = polygon[i]!;
    const [xj, zj] = polygon[j]!;
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}
