/**
 * Mặt bằng Đảo Bé (An Bình), cùng hệ toạ độ và tỉ lệ với Đảo Lớn (xem `harbor-layout.ts`).
 *
 * Tâm đảo 15.4298°N 109.0820°E, diện tích khoảng 0,69 km² (≈ 199 đơn vị vuông). Hình dạng và
 * hướng suy từ ảnh chụp trên cao. Toạ độ chưa kiểm chứng.
 */

export const DAO_BE = { x: -34, z: -115 };

/** Đường bờ, toạ độ tính từ tâm đảo. */
export const daoBeCoast: [number, number][] = [
  [-11.2, 0.4],
  [-9.4, -2.8],
  [-6, -5],
  [-3.8, -6.2],
  [0.2, -6.3],
  [5, -6],
  [8.8, -3.8],
  [10.2, -0.4],
  [9.1, 3],
  [5.6, 5.6],
  [1, 6.6],
  [-3, 6.4],
  [-7, 5],
  [-10, 3],
];

/** Địa điểm có toạ độ trong `data/places.json`, tính từ tâm đảo. */
export const daoBeSpots = {
  muralVillage: { x: -4.3, z: 4.3 },
  baiNgang: { x: -3.8, z: -5.4 },
  phongBa: { x: -7.9, z: 0.2 },
};
