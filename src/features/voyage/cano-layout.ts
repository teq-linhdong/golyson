/**
 * Tuyến ca nô Đảo Lớn – Đảo Bé, toạ độ (x, z) của Đảo Lớn. Điểm đầu là chỗ đậu cạnh đầu tây bến
 * Bến Đình, lùi vào trong để tàu cao tốc cập bến không đè lên; điểm cuối là mép nam sàn cầu tàu ở
 * Đảo Bé. Đường vòng qua mũi tây Đảo Lớn là ước lượng, không phải luồng thật.
 */

import { DAO_BE } from './dao-be-layout';

export const canoRoute: [number, number][] = [
  [20.5, -2.8],
  [13, -2.4],
  [2, -3.5],
  [-10, -11],
  [-20, -27],
  [-25, -50],
  [-29, -74],
  [-28, -92],
  [DAO_BE.x + 1.5, DAO_BE.z + 17],
  [DAO_BE.x - 1.8, DAO_BE.z + 16.35],
];

/** Chiều dài ca nô trong mô hình, chọn cho vừa đầu bến chữ T ở Đảo Bé, dài 2 đơn vị (ước lượng). */
export const CANO_LENGTH = 1.7;

/** Từ bến Đảo Bé đi một vòng quanh đảo (theo chiều tàu đang đậu) rồi về lại bến. Ước lượng. */
const aroundRoute: [number, number][] = (
  [
    [-1.8, 16.35],
    [-5.5, 17.8],
    [-11, 14],
    [-15.5, 6],
    [-16, -3],
    [-10, -10.5],
    [0, -12.5],
    [10, -10],
    [16, -1],
    [15, 8],
    [9, 15],
    [2, 17.2],
    [-1.8, 16.35],
  ] as const
).map(([x, z]) => [DAO_BE.x + x, DAO_BE.z + z]);

/** Từ Đảo Bé về Bến Đình; đoạn cuối quay đầu để đậu đúng chỗ, đúng hướng như lúc đầu. */
const backRoute: [number, number][] = [
  [DAO_BE.x - 1.8, DAO_BE.z + 16.35],
  [DAO_BE.x - 5, DAO_BE.z + 17.6],
  [DAO_BE.x - 2, DAO_BE.z + 20],
  [-28, -92],
  [-29, -74],
  [-25, -50],
  [-20, -27],
  [-10, -11],
  [2, -3.5],
  [13, -2.4],
  [19, -0.8],
  [22, -1.2],
  [22.6, -2.3],
  [21.8, -2.8],
  [20.5, -2.8],
];

/**
 * Từ Bến Đình đi một vòng quanh Đảo Lớn: sang tây, lên bắc, vòng ngoài Hòn Mù Cu rồi về phía
 * nam, luồn dưới đầu bến tàu về chỗ đậu. Ước lượng.
 */
const islandRoute: [number, number][] = [
  [20.5, -2.8],
  [13, -1.5],
  [2, -3],
  [-10, -9],
  [-18, -18],
  [-19, -28],
  [-13, -38],
  [-6, -44],
  [5, -48],
  [20, -50],
  [36, -50],
  [52, -47],
  [68, -43],
  [82, -37],
  [89, -28],
  [90, -19],
  [83, -13],
  [72, -10],
  [63, -7],
  [53, -2],
  [45, 3],
  [37, 7.5],
  [29, 9.5],
  [23.5, 8],
  [22, 3],
  [22.8, -1.2],
  [22, -2.6],
  [20.5, -2.8],
];

export const canoRoutes = {
  out: canoRoute,
  around: aroundRoute,
  back: backRoute,
  island: islandRoute,
};
export type CanoLeg = keyof typeof canoRoutes;
