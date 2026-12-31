/**
 * Bãi cát quanh Đảo Lớn: dải dốc từ mép đất ra biển. Bề rộng là ước lượng và phóng to so với tỉ lệ
 * để còn nhìn thấy. Chừa mặt trước cảng Bến Đình và mép âu neo đậu An Hải.
 */

import { coast } from './island-coast';

/** Bề rộng tính cả phần ngập nước. */
const WIDTH = 2.4;
/** Độ dài tối đa một đoạn; đoạn ngắn thì đường mới cong đều. */
const STEP = 1;
/** Số lượt lấy trung bình điểm kề: đường bờ giữ gần hình gốc, mép ngoài tròn hơn. */
const SHORE_SMOOTHING = 8;
const EDGE_SMOOTHING = 40;

type Point = [number, number];

/** `shore` nằm trên đường bờ, `edge` là mép ngoài của bãi. */
export type BeachPoint = { shore: Point; edge: Point };

const isPortFront = ([x, z]: Point) => x >= 21 && x <= 42 && z > -8;
const isBasinSide = ([x, z]: Point) => x >= 66 && x <= 77 && z >= -26 && z <= -18;
/** Cảng và âu đặt khít đường bờ gốc nên chỗ đó không bo tròn và không có bãi. */
const isBuilt = (point: Point) => isPortFront(point) || isBasinSide(point);

/** Đường bờ gốc chia thành các đoạn ngắn. */
const samples: Point[] = coast.flatMap(([ax, az], index) => {
  const [bx, bz] = coast[(index + 1) % coast.length]!;
  const count = Math.ceil(Math.hypot(bx - ax, bz - az) / STEP);
  return Array.from({ length: count }, (_, step): Point => {
    const t = step / count;
    return [ax + (bx - ax) * t, az + (bz - az) * t];
  });
});

const at = (points: Point[], index: number) => points[(index + points.length) % points.length]!;

/** Kéo mỗi điểm về gần trung bình hai điểm kề, lặp nhiều lượt thì hết góc nhọn. */
function smooth(points: Point[], passes: number) {
  let current = points;
  for (let pass = 0; pass < passes; pass++) {
    current = current.map(([x, z], index): Point => {
      const [ax, az] = at(current, index - 1);
      const [bx, bz] = at(current, index + 1);
      return [(ax + 2 * x + bx) / 4, (az + 2 * z + bz) / 4];
    });
  }
  return current;
}

/** Đường bờ đã bo tròn, dùng để dựng nền đảo và mép trong của bãi. */
export const shoreline: Point[] = smooth(samples, SHORE_SMOOTHING).map((point, index) =>
  isBuilt(samples[index]!) ? samples[index]! : point,
);

/** Dương hay âm tuỳ đường bờ đi theo chiều nào, để pháp tuyến luôn quay ra biển. */
const winding = Math.sign(
  shoreline.reduce((area, [x, z], index) => {
    const [bx, bz] = at(shoreline, index + 1);
    return area + x * bz - bx * z;
  }, 0),
);

/** Các điểm của bãi, đi một vòng theo đường bờ. */
export function beachPoints(): BeachPoint[] {
  // Bãi thu dần về 0 khi tới cảng hoặc âu.
  let widths: number[] = shoreline.map((point) => (isBuilt(point) ? 0 : WIDTH));
  for (let pass = 0; pass < SHORE_SMOOTHING; pass++) {
    widths = widths.map((width, index) =>
      width === 0
        ? 0
        : (widths.at(index - 1)! + 2 * width + widths[(index + 1) % widths.length]!) / 4,
    );
  }

  const edges = smooth(
    shoreline.map(([x, z], index): Point => {
      const [ax, az] = at(shoreline, index - 1);
      const [bx, bz] = at(shoreline, index + 1);
      const length = Math.hypot(bx - ax, bz - az);
      // Bề rộng lượn sóng thoải dọc bờ, chu kỳ chẵn để khép vòng không bị gãy.
      const turn = (index / shoreline.length) * Math.PI * 2;
      const width = widths[index]! * (1 + Math.sin(turn * 9) * 0.1);
      return [
        x + ((winding * (bz - az)) / length) * width,
        z + ((winding * (ax - bx)) / length) * width,
      ];
    }),
    EDGE_SMOOTHING,
  );

  // Bo tròn làm mép xê dịch, nên chỗ không có bãi phải trả về đúng đường bờ.
  return shoreline.map((shore, index) => ({
    shore,
    edge: widths[index]! > 0 ? edges[index]! : shore,
  }));
}
