/**
 * Năm ngọn núi lửa trên đảo Lớn. Tên theo nguồn công khai; hình dáng và cỡ ước lượng theo ảnh.
 * Vị trí Thới Lới và Giếng Tiền theo toạ độ trong `data/places.json` (xem `harbor-layout.ts`);
 * ba ngọn còn lại chưa có toạ độ nên đặt ước lượng.
 */

export const volcanoes = [
  { name: 'Thới Lới', x: 47, z: -28.5, radius: 10, rim: 6, height: 6.5, segments: 20 },
  { name: 'Giếng Tiền', x: 5.3, z: -30, radius: 6.8, rim: 4.3, height: 4.8, segments: 16 },
  { name: 'Hòn Sỏi', x: 19, z: -34, radius: 5.5, rim: 1.9, height: 4.8, segments: 14 },
  { name: 'Hòn Vung', x: 30, z: -33, radius: 4.6, rim: 1.8, height: 3.9, segments: 12 },
  { name: 'Hòn Tai', x: 14, z: -20.5, radius: 3.6, rim: 1.3, height: 3.2, segments: 10 },
] as const;

export type Volcano = (typeof volcanoes)[number];
