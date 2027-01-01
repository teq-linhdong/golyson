/**
 * Đường tàu cao tốc Sa Kỳ – Bến Đình, toạ độ (x, z) của cảnh. Gần đảo, tàu đi ngoài rạn nông
 * (nước ngả xanh lá) rồi theo luồng nước sâu vào cảng.
 */

/** Đảo Lớn đặt lệch về phía đông một đoạn này so với toạ độ của đảo. */
export const ISLAND_X = 90;

/** Đoạn cuối, toạ độ của đảo: đi phía nam rạn nông rồi rẽ vào mép nam của bến. */
const arrival: [number, number][] = [
  [-32, 10],
  [-12, 15],
  [7, 17],
  [18, 13],
  [22.5, 6.4],
  [27.6, 5.55],
];

export const ferryRoute: [number, number][] = [
  [-28.6, 2.75],
  [-22, 4],
  [-6, -3],
  [18, -8],
  [42, 1],
  ...arrival.map(([x, z]): [number, number] => [x + ISLAND_X, z]),
];

/** Luồng nạo sâu cắt qua rạn trước cảng (toạ độ của đảo). */
export const channel: [number, number][] = [
  [12, 18],
  [18, 13],
  [22.5, 6.4],
  [27.6, 5.55],
  [32, 5.55],
];
