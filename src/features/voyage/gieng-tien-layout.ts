/**
 * Mặt bằng núi Giếng Tiền: miệng núi tròn đường kính 500 m, đỉnh vành cao 86–90 m (chủ dự án cung
 * cấp, chưa kiểm chứng). Lưới SRTM làm mòn vành bắc mỏng nên vành và lòng chảo được dựng lại theo
 * ảnh; ngoài chân núi vẫn theo lưới.
 */

/**
 * Tâm miệng đo trên lưới độ cao (15.3866°N 109.1040°E), đổi sang (x, z) của đảo. `radius` là bán kính
 * vành, `floor` là độ cao đáy (mét, ước lượng theo lưới).
 */
export const crater = { x: 6.37, z: -33.9, radius: 4.25, floor: 34 };

/** Đáy phẳng chiếm phần này của bán kính vành. */
const FLOOR_REACH = 0.62;

/** Khoảng cách tới tâm miệng và hướng (`north` là 1 ở chính bắc, `east` là 1 ở chính đông). */
export function fromCrater(x: number, z: number) {
  const [dx, dz] = [x - crater.x, z - crater.z];
  const reach = Math.hypot(dx, dz);
  return { reach, north: reach ? -dz / reach : 0, east: reach ? dx / reach : 0 };
}

/** Độ cao đỉnh vành (mét): cao nhất phía nam, thấp nhất phía bắc giáp biển. */
export const crestAt = (north: number, east: number) => 76 - 14 * north + 6 * Math.max(east, 0);

/** Bề rộng sườn ngoài (đơn vị); phía bắc hẹp hơn vì là vách. */
export const flankAt = (north: number) => 2.15 - 0.8 * Math.max(north, 0);

export const isCraterFloor = (x: number, z: number) =>
  fromCrater(x, z).reach < crater.radius * FLOOR_REACH;

/** Sửa độ cao `elevation` (mét) của lưới tại (x, z) theo hình miệng núi. */
export function shapeGiengTien(x: number, z: number, elevation: number) {
  const { reach, north, east } = fromCrater(x, z);
  const { radius, floor } = crater;
  const crest = crestAt(north, east);
  if (reach <= radius) {
    const climb = Math.max(0, reach / radius - FLOOR_REACH) / (1 - FLOOR_REACH);
    return floor + (crest - floor) * climb ** 1.4;
  }
  const out = Math.min(1, (reach - radius) / flankAt(north));
  return crest + (elevation - crest) * out;
}
