/**
 * Tên và vị trí các núi trên Đảo Lớn, dùng cho nhãn; hình núi lấy từ lưới độ cao (`thoi-loi.ts`).
 * Vị trí Thới Lới, Giếng Tiền, Hòn Sỏi và Hòn Vung theo OpenStreetMap (Hòn Vung dời lên bắc, xem
 * `HON_VUNG`). Hòn Tai chưa tìm được toạ độ và không có đỉnh riêng trên lưới: vị trí là ước lượng.
 */

export const volcanoes = [
  { name: 'Thới Lới', x: 47, z: -29.5, height: 6.5 },
  { name: 'Giếng Tiền', x: 6.4, z: -33.9, height: 3.8 },
  { name: 'Hòn Sỏi', x: 17.5, z: -24.2, height: 4.5 },
  { name: 'Hòn Vung', x: 31.6, z: -20.1, height: 2 },
  { name: 'Hòn Tai', x: 14, z: -20.5, height: 3.2 },
] as const;

export type Volcano = (typeof volcanoes)[number];
