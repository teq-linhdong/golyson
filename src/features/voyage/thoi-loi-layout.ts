/**
 * Mặt bằng núi Thới Lới (toạ độ tính từ tâm chân núi; -z là hướng bắc).
 *
 * Diện tích chân núi khoảng 1,2 km² và độ cao khoảng 169 m do chủ dự án cung cấp, chưa kiểm chứng.
 * Hình dáng ước lượng theo ảnh: miệng núi lệch về tây nam, vai núi rộng và thấp thoải ra đông bắc,
 * vách đá phía biển bắc. Độ cao phóng đại khoảng 2,3 lần để núi không dẹt.
 */

/** Góc: 0 là nam, π/2 là đông, π là bắc, 3π/2 là tây. */
type Angle = number;

export type Point = { x: number; y: number; z: number };

/** Độ cao đáy miệng núi. */
export const FLOOR = 3.2;

/** Tâm và bán kính vành miệng. */
export const crater = { x: -2, z: 0.2, radius: 5.8 };

/** Bán kính vòng trong, tính theo bán kính vành: mép trong, mép đáy. */
export const LIP = 0.9;
export const FLOOR_EDGE = 0.72;

/** Bán kính chân núi theo hướng: dài theo đông tây, phía bắc vươn ra sát biển. */
export function outline(angle: Angle) {
  const [x, z] = [Math.sin(angle), Math.cos(angle)];
  const radius = 1 / Math.hypot(x / 11.5, z / (z > 0 ? 8.5 : 11));
  return radius * (1 + Math.sin(angle * 3 + 1) * 0.04 + Math.sin(angle * 7) * 0.02);
}

/** Điểm (dx, dz) tính từ tâm chân núi có nằm trong chân núi nới thêm `margin` không. */
export const isOnThoiLoi = (dx: number, dz: number, margin = 0) =>
  Math.hypot(dx, dz) <= outline(Math.atan2(dx, dz)) + margin;

/** Độ dốc đứng của chân núi: 1 là vách đá phía biển bắc, 0 là sườn thoải. */
export const cliffness = (angle: Angle) =>
  Math.min(1, Math.max(0, (-Math.cos(angle) - 0.35) / 0.4));

/** Khoảng cách góc (radian) giữa hai hướng. */
export const away = (angle: Angle, center: Angle) =>
  Math.abs(Math.atan2(Math.sin(angle - center), Math.cos(angle - center)));

/** Độ cao vành miệng: cao nhất phía tây, thấp nhất phía bắc, có hai mỏm đá nhô lên. */
export function rimHeight(angle: Angle) {
  const heights = [5.8, 5.4, 4.5, 6.3] as const; // nam, đông, bắc, tây
  const turn = (((angle / (Math.PI / 2)) % 4) + 4) % 4;
  const from = Math.floor(turn);
  const mix = (1 - Math.cos((turn - from) * Math.PI)) / 2;
  const knob = (center: Angle, height: number) =>
    height * Math.max(0, 1 - away(angle, center) / 0.45);
  return (
    heights[from % 4]! * (1 - mix) +
    heights[(from + 1) % 4]! * mix +
    knob(Math.PI * 1.6, 0.6) +
    knob(Math.PI * 0.3, 0.6)
  );
}

const along = (angle: Angle, radius: number, y: number): Point => ({
  x: crater.x + Math.sin(angle) * radius,
  y,
  z: crater.z + Math.cos(angle) * radius,
});

/**
 * Các vòng sườn ngoài từ chân lên vành; `climb` là phần quãng đường từ chân (0) tới vành (1).
 */
export function flank(angle: Angle): (Point & { climb: number })[] {
  const cliff = cliffness(angle);
  const top = rimHeight(angle);
  const radius = outline(angle);
  const foot = { x: Math.sin(angle) * radius, z: Math.cos(angle) * radius };
  const crest = along(angle, crater.radius, top);
  // Khe xói chạy dọc sườn.
  const gully = Math.sin(angle * 11 + 2) * 0.07 + Math.sin(angle * 17) * 0.04;
  const rings = [
    { climb: 0, y: 0, shift: 0 },
    { climb: 0.24 - cliff * 0.19, y: top * 0.24 * (1 - cliff) + 2.3 * cliff, shift: gully * 0.5 },
    { climb: 0.5, y: top * 0.55, shift: gully },
    { climb: 0.78, y: top * 0.76, shift: -gully },
    { climb: 1, y: top, shift: 0 },
  ];
  return rings.map(({ climb, y, shift }) => ({
    climb,
    x: foot.x + (crest.x - foot.x) * (climb + shift),
    y,
    z: foot.z + (crest.z - foot.z) * (climb + shift),
  }));
}

/** Các vòng trong lòng miệng từ vành xuống tâm; `reach` là tỉ lệ so với bán kính vành. */
export function bowl(angle: Angle): (Point & { reach: number })[] {
  const top = rimHeight(angle);
  return [
    { reach: 1, y: top },
    { reach: LIP, y: top - 0.3 },
    { reach: FLOOR_EDGE, y: FLOOR },
    { reach: 0, y: FLOOR },
  ].map(({ reach, y }) => ({ reach, ...along(angle, crater.radius * reach, y) }));
}

function between(from: Point, to: Point, mix: number): Point {
  return {
    x: from.x + (to.x - from.x) * mix,
    y: from.y + (to.y - from.y) * mix,
    z: from.z + (to.z - from.z) * mix,
  };
}

/** Điểm trên sườn ngoài, `climb` từ 0 (chân) đến 1 (vành). */
export function onFlank(angle: Angle, climb: number): Point {
  const rings = flank(angle);
  const index = Math.max(
    1,
    rings.findIndex((ring) => ring.climb >= climb),
  );
  const [low, high] = [rings[index - 1]!, rings[index]!];
  return between(low, high, (climb - low.climb) / (high.climb - low.climb));
}

/** Điểm trên vách trong, `reach` từ `FLOOR_EDGE` (đáy) đến 1 (vành). */
export function onWall(angle: Angle, reach: number): Point {
  const rings = bowl(angle);
  const index = reach > LIP ? 1 : 2;
  const [outer, inner] = [rings[index - 1]!, rings[index]!];
  return between(outer, inner, (outer.reach - reach) / (outer.reach - inner.reach));
}

/** Hồ nước trong miệng: bầu dục, cạnh nam đông nam là đập thẳng. */
export const lake = { radiusX: 3.8, radiusZ: 3.5, damAngle: 0.45, damDistance: 2.5 };

/** Đường bờ hồ (x, z), phóng theo `scale` quanh tâm miệng. */
export function lakeShore(scale = 1): [number, number][] {
  const [dirX, dirZ] = [Math.sin(lake.damAngle), Math.cos(lake.damAngle)];
  return Array.from({ length: 36 }, (_, index) => {
    const turn = (index / 36) * Math.PI * 2;
    const x = Math.cos(turn) * lake.radiusX * scale;
    const z = Math.sin(turn) * lake.radiusZ * scale;
    // Phần lấn qua đập được ép về đúng mặt đập.
    const over = Math.max(0, x * dirX + z * dirZ - lake.damDistance * scale);
    return [crater.x + x - dirX * over, crater.z + z - dirZ * over];
  });
}
