import { describe, expect, it } from 'vitest';

import { crater, crestAt, isCraterFloor } from '@/features/voyage/gieng-tien-layout';
import { elevationAt, FOOT, geo } from '@/features/voyage/thoi-loi-layout';

/** Điểm trên vành theo góc tính từ hướng bắc. */
const onRim = (angle: number): [number, number] => [
  crater.x + Math.sin(angle) * crater.radius,
  crater.z - Math.cos(angle) * crater.radius,
];

describe('mặt bằng núi Giếng Tiền', () => {
  it('tâm miệng đặt đúng toạ độ đo trên lưới', () => {
    const [x, z] = geo(15.3866, 109.104);

    expect(crater.x).toBeCloseTo(x, 1);
    expect(crater.z).toBeCloseTo(z, 1);
  });

  it('miệng rộng 500 m, vành khép kín và cao hơn đáy', () => {
    expect((crater.radius * 2) / 17).toBeCloseTo(0.5, 2);
    for (let step = 0; step < 36; step++) {
      expect(elevationAt(...onRim((step / 36) * Math.PI * 2))).toBeGreaterThan(crater.floor + 20);
    }
  });

  it('đỉnh vành cao 86–90 m ở phía nam, thấp dần về phía biển', () => {
    expect(crestAt(-1, 0)).toBe(90);
    expect(crestAt(1, 0)).toBeLessThan(crestAt(-1, 0));
  });

  it('đáy chảo phẳng và vẫn cao hơn mặt ruộng', () => {
    expect(isCraterFloor(crater.x, crater.z)).toBe(true);
    expect(elevationAt(crater.x, crater.z)).toBe(crater.floor);
    expect(crater.floor).toBeGreaterThan(FOOT);
  });
});
