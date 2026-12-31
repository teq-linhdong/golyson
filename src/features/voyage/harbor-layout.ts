/**
 * Mặt bằng âu neo đậu An Hải và Hòn Mù Cu ở phía đông đảo (toạ độ x, z của đảo; -z là hướng bắc).
 *
 * Đổi từ toạ độ thật, lấy tâm đảo 15.3808°N 109.1175°E đặt tại x = 31, z = -23 và
 * 17 đơn vị = 1 km (1 đơn vị ≈ 60 m):
 *   x = 31 + (kinh độ - 109.1175) × 107,33 × 17
 *   z = -23 - (vĩ độ - 15.3808) × 110,6 × 17
 * Hòn Mù Cu (15.3802°N 109.1459°E) nằm ngang tâm đảo, cách khoảng 3 km về phía đông; vũng neo
 * rộng khoảng 21,6 ha nằm sát phía tây. Toạ độ chưa kiểm chứng, hình dạng ước lượng theo ảnh.
 */

/** Vùng nước neo đậu, khoảng 62 đơn vị vuông (≈ 21,6 ha). */
export const basin: [number, number][] = [
  [67, -25],
  [66.8, -18.6],
  [76.8, -18.4],
  [77, -25.4],
];

/**
 * Kè chắn sóng ba cánh gặp nhau ở góc đông nam âu: một cánh vào bờ, một cánh chạy về tây làm
 * thành âu (chừa cửa cho tàu), một cánh thành đường bê tông ra Hòn Mù Cu.
 */
export const seawalls: [number, number][][] = [
  [
    [77.2, -18.4],
    [77.2, -25.8],
  ],
  [
    [77.2, -18.4],
    [69, -18.3],
  ],
  [
    [77.2, -18.4],
    [81, -21.4],
  ],
];

/** Bãi đất lấn biển của dự án, nằm ngoài cánh kè phía nam. */
export const reclaimed: [number, number][] = [
  [71, -18.2],
  [77.6, -18.2],
  [77, -15.4],
  [73, -14.8],
];

export const muCu = {
  lighthouse: { x: 82.8, z: -22 },
  /** Đảo nhỏ, điểm cực đông. */
  shore: [
    [80.5, -22.9],
    [82.4, -23.8],
    [84.3, -23],
    [84.5, -21],
    [82.8, -20.2],
    [81, -21.2],
  ] as [number, number][],
};
