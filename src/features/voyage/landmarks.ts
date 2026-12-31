/** Những nơi được gắn tên khi máy quay nhìn đảo từ trên cao; (x, y, z) theo toạ độ của đảo. */

import { DAO_BE } from './dao-be-layout';
import { muCu } from './harbor-layout';
import { flagpole, flagpoleSpot } from './thoi-loi-layout';
import { orphanRock } from './thoi-loi-rock';
import { volcanoes, type Volcano } from './volcanoes';

/** Độ dời (x, y) của nhãn so với đỉnh núi, để tên các núi đứng gần nhau không đè lên nhau. */
const labelShift: Partial<Record<Volcano['name'], [number, number]>> = {
  'Giếng Tiền': [-17, 7],
  'Hòn Sỏi': [0, 16],
  'Hòn Tai': [-17, -2],
  'Hòn Vung': [-1, -7],
  'Thới Lới': [15, 10],
};

// Cột cờ rất nhỏ khi nhìn từ cao nên gắn tên ngay trên đỉnh cột.
const yard = flagpoleSpot();
const flagLabel = {
  name: 'Cột cờ',
  x: yard.x - 4,
  y: yard.y + flagpole.height,
  z: yard.z,
};

// Hòn đá cũng nhỏ nên gắn tên; nhãn hạ xuống để không đè tên núi.
const rockLabel = {
  name: 'Đá Mồ Côi',
  x: orphanRock.x - 6,
  y: orphanRock.y - 2,
  z: orphanRock.z,
};

export const landmarks = [
  ...volcanoes.map(({ name, x, z, height }) => {
    const [dx, dy] = labelShift[name] ?? [0, 0];
    return { name, x: x + dx, y: height + 1.3 + dy, z };
  }),
  flagLabel,
  rockLabel,
  { name: 'Âu neo đậu An Hải', x: 74, y: 0, z: -8 },
  { name: 'Đảo Bé', x: DAO_BE.x, y: 16, z: DAO_BE.z },
  { name: 'Hòn Mù Cu', x: muCu.lighthouse.x + 2, y: 5, z: muCu.lighthouse.z - 3 },
];
