import { type Object3D, type PerspectiveCamera, Vector3 } from 'three';

const UP = new Vector3(0, 1, 0);

/**
 * Nghiêng bù một vật cao để trên màn hình nó luôn đứng thẳng: khi máy quay chúi xuống, phối cảnh
 * làm các đường thẳng đứng ở gần mép khung ngả ra ngoài. Vật xoay quanh gốc của chính nó; các
 * nhóm cha chỉ được tịnh tiến.
 */
export function standUpright(object: Object3D, camera: PerspectiveCamera) {
  // Trục mới nằm trong mặt phẳng chứa mắt, gốc vật và phương "lên" của máy quay, gần thẳng đứng
  // nhất có thể. Mọi đường trong mặt phẳng đó đều chiếu thành đường dọc trên màn hình.
  const ray = object.getWorldPosition(new Vector3()).sub(camera.position);
  const normal = ray.cross(new Vector3().copy(UP).applyQuaternion(camera.quaternion)).normalize();
  const axis = new Vector3().copy(UP).addScaledVector(normal, -normal.y).normalize();
  object.quaternion.setFromUnitVectors(UP, axis);
}
