import { describe, expect, it } from 'vitest';

import { DAO_BE } from './dao-be-layout';
import { basin, muCu } from './harbor-layout';
import { landmarks } from './landmarks';
import { flagpoleSpot } from './thoi-loi-layout';
import { orphanRock } from './thoi-loi-rock';
import { volcanoes } from './volcanoes';

const xs = basin.map(([x]) => x);
const zs = basin.map(([, z]) => z);
const middle = (values: number[]) => (Math.min(...values) + Math.max(...values)) / 2;

const places = [
  ...volcanoes,
  { name: 'Cột cờ', ...flagpoleSpot() },
  { name: 'Đá Mồ Côi', ...orphanRock },
  { name: 'Âu neo đậu An Hải', x: middle(xs), z: middle(zs) },
  { name: 'Đảo Bé', ...DAO_BE },
  { name: 'Hòn Mù Cu', ...muCu.lighthouse },
];

describe('nhãn trên đảo', () => {
  it.each(places)('$name: nhãn neo đúng vào vị trí vật thể', ({ name, x, z }) => {
    const label = landmarks.find((landmark) => landmark.name === name)!;

    expect(label.x).toBeCloseTo(x);
    expect(label.z).toBeCloseTo(z);
  });
});
