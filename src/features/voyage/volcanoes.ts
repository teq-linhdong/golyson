/**
 * Năm ngọn núi lửa trên đảo Lớn. Tên theo nguồn công khai; hình dáng và cỡ ước lượng theo ảnh.
 * Vị trí Thới Lới và Giếng Tiền theo toạ độ trong `data/places.json` (xem `harbor-layout.ts`);
 * ba ngọn còn lại chưa có toạ độ nên đặt ước lượng.
 * Thới Lới có hình riêng (`thoi-loi.ts`), không phải nón tròn: chân núi theo `thoi-loi-layout.ts`.
 */

export const volcanoes = [
  { name: 'Thới Lới', x: 47, z: -29.5, radius: 11.5, rim: 5.8, height: 6.6, segments: 64 },
  { name: 'Giếng Tiền', x: 5.3, z: -30, radius: 6.8, rim: 4.3, height: 4.8, segments: 16 },
  { name: 'Hòn Sỏi', x: 19, z: -34, radius: 5.5, rim: 1.9, height: 4.8, segments: 14 },
  { name: 'Hòn Vung', x: 30, z: -33, radius: 4.6, rim: 1.8, height: 3.9, segments: 12 },
  { name: 'Hòn Tai', x: 14, z: -20.5, radius: 3.6, rim: 1.3, height: 3.2, segments: 10 },
] as const;

export type Volcano = (typeof volcanoes)[number];
