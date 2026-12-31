/** Bóng đổ của mặt trời. Một bản đồ bóng không phủ hết cảnh nên đi theo vùng đang nhìn. */

import { type DirectionalLight, PCFShadowMap, Vector3, type WebGLRenderer } from 'three';

const MAP_SIZE = 2048;
/** Khoảng cách từ tâm vùng bóng tới đèn, đủ để không cắt mất núi và cột. */
const DISTANCE = 120;

/**
 * Bật bóng đổ, giữ nguyên hướng nắng đang đặt ở `sun`. Hàm trả về đặt vùng có bóng quanh
 * `center`, mỗi phía `reach` đơn vị.
 */
export function createSunShadow(renderer: WebGLRenderer, sun: DirectionalLight) {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  sun.castShadow = true;
  sun.shadow.mapSize.set(MAP_SIZE, MAP_SIZE);
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.04;
  sun.shadow.camera.far = DISTANCE * 2;

  const direction = sun.position.clone().normalize();
  const right = new Vector3(0, 1, 0).cross(direction).normalize();
  const up = direction.clone().cross(right);
  const snapped = new Vector3();

  return (center: Vector3, reach: number) => {
    // Dời theo từng điểm ảnh của bản đồ bóng để mép bóng không rung khi tàu chạy.
    const texel = (reach * 2) / MAP_SIZE;
    const snap = (axis: Vector3) => Math.round(center.dot(axis) / texel) * texel;
    snapped
      .copy(right)
      .multiplyScalar(snap(right))
      .addScaledVector(up, snap(up))
      .addScaledVector(direction, center.dot(direction));
    sun.target.position.copy(snapped);
    sun.position.copy(snapped).addScaledVector(direction, DISTANCE);

    const box = sun.shadow.camera;
    box.left = -reach;
    box.right = reach;
    box.top = reach;
    box.bottom = -reach;
    box.updateProjectionMatrix();
  };
}
