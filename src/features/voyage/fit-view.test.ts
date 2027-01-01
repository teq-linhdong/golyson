import { PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';

import { fitView } from '@/features/voyage/fit-view';

const points = [
  new Vector3(-45, 0, -121),
  new Vector3(175, 8, -45),
  new Vector3(60, 0, 15),
  new Vector3(90, 3, -20),
];

describe('fitView', () => {
  it.each([4 / 3, 3 / 2, 0.6])('mọi điểm đều nằm trong khung có tỉ lệ %s', (aspect) => {
    const camera = new PerspectiveCamera(50, aspect, 0.5, 2000);
    const target = new Vector3();

    fitView(points, new Vector3(0.1, 1.2, 0.9), camera, 0.9, target, camera.position);
    camera.lookAt(target);
    camera.updateMatrixWorld();

    const edges = points.map((point) => {
      const { x, y } = point.clone().project(camera);
      return Math.max(Math.abs(x), Math.abs(y));
    });
    // Không điểm nào lọt ra ngoài, và có điểm chạm sát viền (không lùi quá xa).
    expect(Math.max(...edges)).toBeLessThanOrEqual(0.9 + 1e-6);
    expect(Math.max(...edges)).toBeGreaterThan(0.85);
  });
});
