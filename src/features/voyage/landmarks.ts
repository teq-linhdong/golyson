/**
 * Những nơi được gắn tên khi máy quay nhìn đảo từ trên cao; (x, y, z) theo toạ độ của đảo và là
 * điểm trên chính vật thể. Không dời điểm này để tránh đè nhãn: việc xếp nhãn ở `label-layout.ts`.
 */

import { DAO_BE } from './dao-be-layout';
import { basin, muCu } from './harbor-layout';
import { flagpole, flagpoleSpot, heightAt } from './thoi-loi-layout';
import { orphanRock } from './thoi-loi-rock';
import { toVo } from './to-vo-arch';
import { volcanoes } from './volcanoes';

/** Giữa khung bao của một vùng trên mặt bằng. */
function center(shape: [number, number][]) {
  const xs = shape.map(([x]) => x);
  const zs = shape.map(([, z]) => z);
  return {
    x: (Math.min(...xs) + Math.max(...xs)) / 2,
    z: (Math.min(...zs) + Math.max(...zs)) / 2,
  };
}

const yard = flagpoleSpot();

/** Theo thứ tự ưu tiên: nhãn đứng trước được chọn chỗ trước. */
export const landmarks = [
  ...volcanoes.map(({ name, x, z }) => ({ name, x, y: heightAt(x, z), z })),
  { name: 'Cột cờ', x: yard.x, y: yard.y + flagpole.height, z: yard.z },
  { name: 'Đá Mồ Côi', x: orphanRock.x, y: orphanRock.y, z: orphanRock.z },
  { name: 'Âu neo đậu An Hải', y: 0, ...center(basin) },
  { name: 'Cổng Tò Vò', x: toVo.x, y: toVo.top, z: toVo.z },
  { name: 'Đảo Bé', x: DAO_BE.x, y: 3, z: DAO_BE.z },
  { name: 'Hòn Mù Cu', x: muCu.lighthouse.x, y: 3, z: muCu.lighthouse.z },
];
