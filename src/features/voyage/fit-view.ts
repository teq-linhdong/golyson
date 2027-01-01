/** Đặt máy quay sao cho mọi điểm cần thấy đều nằm trong khung hình. */

import { MathUtils, type PerspectiveCamera, Vector3 } from 'three';

const UP = new Vector3(0, 1, 0);

/**
 * Ghi vào `target` giữa các điểm, và vào `position` chỗ đặt máy quay theo hướng `direction` (từ
 * điểm nhìn về máy quay), lùi vừa đủ để điểm nào cũng nằm trong phần `fill` của khung.
 */
export function fitView(
  points: Vector3[],
  direction: Vector3,
  camera: Pick<PerspectiveCamera, 'fov' | 'aspect'>,
  fill: number,
  target: Vector3,
  position: Vector3,
) {
  const min = points[0]!.clone();
  const max = points[0]!.clone();
  for (const point of points) {
    min.min(point);
    max.max(point);
  }
  target.addVectors(min, max).multiplyScalar(0.5).setY(0);

  const back = direction.clone().normalize();
  const right = new Vector3().crossVectors(UP, back).normalize();
  const up = new Vector3().crossVectors(back, right);
  const tanUp = Math.tan(MathUtils.degToRad(camera.fov) / 2) * fill;
  const tanRight = tanUp * camera.aspect;
  const offset = new Vector3();
  const distance = Math.max(
    ...points.map((point) => {
      offset.subVectors(point, target);
      // Điểm càng gần máy quay thì càng phải lùi xa.
      const near = offset.dot(back);
      return (
        near + Math.max(Math.abs(offset.dot(right)) / tanRight, Math.abs(offset.dot(up)) / tanUp)
      );
    }),
  );
  position.copy(target).addScaledVector(back, distance);
}
