/**
 * Tên và vị trí các núi trên Đảo Lớn, dùng cho nhãn; hình núi lấy từ lưới độ cao (`thoi-loi.ts`).
 * Vị trí Thới Lới, Giếng Tiền và Hòn Vung theo OpenStreetMap (Hòn Vung dời lên bắc, xem
 * `HON_VUNG`). Hòn Sỏi và Hòn Tai theo toạ độ chủ dự án cung cấp, chưa kiểm chứng; lưới không có đỉnh riêng cho Hòn Tai.
 */

import { geo } from './thoi-loi-layout';

const [soiX, soiZ] = geo(15.38193, 109.110487);
const [taiX, taiZ] = geo(15.3830728, 109.1001218);

export const volcanoes = [
  { name: 'Thới Lới', x: 47, z: -29.5, height: 6.5 },
  { name: 'Giếng Tiền', x: 6.4, z: -33.9, height: 3.8 },
  { name: 'Hòn Sỏi', x: soiX, z: soiZ, height: 4.5 },
  { name: 'Hòn Vung', x: 31.6, z: -20.1, height: 2 },
  { name: 'Hòn Tai', x: taiX, z: taiZ, height: 3.2 },
] as const;

export type Volcano = (typeof volcanoes)[number];
