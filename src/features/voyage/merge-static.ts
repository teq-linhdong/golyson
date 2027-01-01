import { type BufferGeometry, Group, InstancedMesh, Mesh, MeshLambertMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/**
 * Gộp các khối đứng yên cùng vật liệu thành một, để mỗi khung hình chỉ còn vài chục lần vẽ.
 * Khối có ảnh dán (chữ) và khối nhân bản được giữ nguyên.
 */
export function mergeStatic(root: Group) {
  root.updateMatrixWorld(true);
  const byMaterial = new Map<MeshLambertMaterial, Mesh[]>();
  root.traverse((object) => {
    if (!(object instanceof Mesh) || object instanceof InstancedMesh) return;
    if (!(object.material instanceof MeshLambertMaterial) || object.material.map) return;
    const list = byMaterial.get(object.material) ?? [];
    list.push(object);
    byMaterial.set(object.material, list);
  });

  const toLocal = root.matrixWorld.clone().invert();
  for (const [material, meshes] of byMaterial) {
    const parts = meshes.map((mesh) => {
      const source = mesh.geometry as BufferGeometry;
      const part = source.index ? source.toNonIndexed() : source.clone();
      part.deleteAttribute('uv');
      part.clearGroups();
      return part.applyMatrix4(mesh.matrixWorld.clone().premultiply(toLocal));
    });
    root.add(new Mesh(mergeGeometries(parts), material));
    for (const part of parts) part.dispose();
    for (const mesh of meshes) {
      mesh.removeFromParent();
      mesh.geometry.dispose();
    }
  }
}
