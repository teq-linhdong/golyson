/** Những nơi được gắn tên khi máy quay nhìn đảo từ trên cao; (x, y, z) theo toạ độ của đảo. */

import { DAO_BE } from './dao-be-layout';
import { muCu } from './harbor-layout';
import { volcanoes, type Volcano } from './volcanoes';

/** Độ dời (x, y) của nhãn so với đỉnh núi, để tên các núi đứng gần nhau không đè lên nhau. */
const labelShift: Partial<Record<Volcano['name'], [number, number]>> = {
  'Giếng Tiền': [-20, 2],
  'Hòn Sỏi': [-6, 30],
  'Hòn Vung': [5, 15],
  'Thới Lới': [15, 10],
};

export const landmarks = [
  ...volcanoes.map(({ name, x, z, height }) => {
    const [dx, dy] = labelShift[name] ?? [0, 0];
    return { name, x: x + dx, y: height + 1.3 + dy, z };
  }),
  { name: 'Âu neo đậu An Hải', x: 74, y: 0, z: -8 },
  { name: 'Đảo Bé', x: DAO_BE.x, y: 16, z: DAO_BE.z },
  { name: 'Hòn Mù Cu', x: muCu.lighthouse.x + 2, y: 5, z: muCu.lighthouse.z - 3 },
];
