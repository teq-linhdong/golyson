import { Group, PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';

import { standUpright } from './upright';

describe('standUpright', () => {
  it('giữ vật đứng thẳng trên màn hình khi máy quay chúi xuống và vật ở gần mép khung', () => {
    const camera = new PerspectiveCamera(50, 1.5, 0.5, 900);
    camera.position.set(0, 80, 60);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    const tower = new Group();
    tower.position.set(40, 1, -10);

    standUpright(tower, camera);
    tower.updateMatrixWorld();

    const foot = tower.localToWorld(new Vector3()).project(camera);
    const top = tower.localToWorld(new Vector3(0, 3, 0)).project(camera);
    expect(top.x).toBeCloseTo(foot.x, 6);
    expect(top.y).toBeGreaterThan(foot.y);
  });
});
