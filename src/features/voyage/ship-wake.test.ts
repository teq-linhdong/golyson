import { CatmullRomCurve3, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';

import { createShipWake } from './ship-wake';
import { TRIP_SECONDS, voyageAt } from './timeline';

describe('bọt nước suốt chuyến tàu', () => {
  const route = new CatmullRomCurve3([new Vector3(0, 0, 0), new Vector3(100, 0, 0)]);

  it('vẽ được từ lúc rời bến tới khi cập bến', () => {
    const { trail, update, dispose } = createShipWake('white', 0.72);
    for (let time = 0; time <= TRIP_SECONDS + 1; time += 0.1) {
      update(route, voyageAt(time), time, () => 0);
    }
    const positions = trail.geometry.attributes.position!;
    expect(Array.from(positions.array).every(Number.isFinite)).toBe(true);
    dispose();
  });

  it('sát bến thì dải bọt vẫn nối tới mũi tàu, quá điểm cuối đường đi', () => {
    const { trail, update, dispose } = createShipWake('white', 0.72);
    update(route, { distance: 1, speed: 0.5 }, 0, () => 0);
    expect(trail.geometry.attributes.position!.getX(3)).toBeGreaterThan(101);
    dispose();
  });
});
