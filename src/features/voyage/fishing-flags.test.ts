import { Group } from 'three';
import { describe, expect, it } from 'vitest';

import { createFishingFlags, markFlag } from './fishing-flags';

describe('cờ tàu cá', () => {
  it('gộp mọi lá cờ thành một khối, mép sát cột nằm đúng chỗ trong cảnh', () => {
    const root = new Group();
    const harbor = new Group();
    harbor.position.x = 100;
    root.add(harbor);
    markFlag(harbor, 0.6, 0, 2, 0);
    markFlag(harbor, 0.6, 5, 2, 0);

    const colors = { roof: '#ff0000', sun: '#ffff00' } as Parameters<typeof createFishingFlags>[1];
    const { flags, dispose } = createFishingFlags(root, colors);
    flags.geometry.computeBoundingBox();
    const { min, max } = flags.geometry.boundingBox!;

    expect(min.x).toBeCloseTo(99.7);
    expect(max.x).toBeCloseTo(105.3);
    const along = Array.from(flags.geometry.attributes.along!.array);
    expect(Math.min(...along)).toBeCloseTo(0);
    expect(Math.max(...along)).toBeCloseTo(1);
    dispose();
  });
});
