/** Hình lá cờ đỏ sao vàng và cách nó uốn trong gió: hàm thuần, không phụ thuộc Three.js. */

/** Bán kính sao so với chiều cao lá cờ, trùng với cờ đứng yên trong `flag.ts`. */
const STAR_RADIUS = 0.3;

const starPoints = Array.from({ length: 10 }, (_, index) => {
  const angle = Math.PI / 2 + (index * Math.PI) / 5;
  const radius = index % 2 ? STAR_RADIUS * 0.4 : STAR_RADIUS;
  return [Math.cos(angle) * radius, Math.sin(angle) * radius] as const;
});

function isInStar(x: number, y: number) {
  let isInside = false;
  starPoints.forEach(([ax, ay], index) => {
    const [bx, by] = starPoints.at(index - 1)!;
    if (ay > y !== by > y && x < ax + ((y - ay) / (by - ay)) * (bx - ax)) isInside = !isInside;
  });
  return isInside;
}

/** Ảnh RGBA của lá cờ 3:2, hàng đầu là mép dưới; `red`, `yellow` là màu dạng 0xrrggbb. */
export function flagPixels(height: number, red: number, yellow: number) {
  const width = (height * 3) / 2;
  const data = new Uint8Array(width * height * 4).fill(255);
  const samples = [1 / 6, 1 / 2, 5 / 6];
  for (let row = 0; row < height; row++) {
    for (let column = 0; column < width; column++) {
      // Lấy mẫu 3×3 mỗi điểm ảnh cho mép sao mịn.
      let hits = 0;
      for (const dx of samples) {
        for (const dy of samples) {
          if (isInStar((column + dx - width / 2) / height, (row + dy - height / 2) / height))
            hits++;
        }
      }
      const share = hits / samples.length ** 2;
      [16, 8, 0].forEach((shift, channel) => {
        const from = (red >> shift) & 0xff;
        const to = (yellow >> shift) & 0xff;
        data[(row * width + column) * 4 + channel] = Math.round(from + (to - from) * share);
      });
    }
  }
  return data;
}

/**
 * Độ lệch của một điểm trên lá cờ, tính theo bề rộng cờ. `along` từ 0 (sát cột) đến 1 (đuôi cờ).
 * Đứng yên thì cờ phẳng; chạy càng nhanh càng bay mạnh.
 */
export function flagWave(along: number, time: number, speed: number) {
  const reach = along * speed;
  return {
    side: Math.sin(along * 9 - time * 13) * 0.24 * reach,
    lift: Math.sin(along * 6 - time * 9) * 0.13 * reach,
  };
}
