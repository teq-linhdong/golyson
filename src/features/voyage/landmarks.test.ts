import { describe, expect, it } from 'vitest';

import { DAO_BE } from './dao-be-layout';
import { basin, muCu } from './harbor-layout';
import { landmarks } from './landmarks';
import { flagpoleSpot, geo, heightAt } from './thoi-loi-layout';
import { orphanRock } from './thoi-loi-rock';
import { toVo } from './to-vo-arch';
import { volcanoes } from './volcanoes';

const xs = basin.map(([x]) => x);
const zs = basin.map(([, z]) => z);
const middle = (values: number[]) => (Math.min(...values) + Math.max(...values)) / 2;

const places = [
  ...volcanoes,
  { name: 'Cột cờ', ...flagpoleSpot() },
  { name: 'Đá Mồ Côi', ...orphanRock },
  { name: 'Âu neo đậu An Hải', x: middle(xs), z: middle(zs) },
  { name: 'Cổng Tò Vò', ...toVo },
  { name: 'Đảo Bé', ...DAO_BE },
  { name: 'Hòn Mù Cu', ...muCu.lighthouse },
];

describe('nhãn trên đảo', () => {
  it.each(places)('$name: nhãn neo đúng vào vị trí vật thể', ({ name, x, z }) => {
    const label = landmarks.find((landmark) => landmark.name === name)!;

    expect(label.x).toBeCloseTo(x);
    expect(label.z).toBeCloseTo(z);
  });

  it.each(volcanoes)('$name: chấm nằm sát mặt đất, không lơ lửng sang núi phía sau', (volcano) => {
    const label = landmarks.find((landmark) => landmark.name === volcano.name)!;

    expect(label.y).toBeCloseTo(heightAt(volcano.x, volcano.z));
  });

  it.each([
    { name: 'Hòn Sỏi', lat: 15.38193, lng: 109.110487 },
    { name: 'Hòn Tai', lat: 15.3830728, lng: 109.1001218 },
  ])('$name: đặt theo toạ độ chủ dự án cung cấp', ({ name, lat, lng }) => {
    const [x, z] = geo(lat, lng);
    const label = landmarks.find((landmark) => landmark.name === name)!;

    expect(label.x).toBeCloseTo(x);
    expect(label.z).toBeCloseTo(z);
  });
});
