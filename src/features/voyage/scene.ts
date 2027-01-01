/** Mô hình 3D của chuyến tàu Sa Kỳ → Bến Đình. Hình minh hoạ, không theo tỉ lệ bản đồ. */

import {
  BufferGeometry,
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  DirectionalLight,
  Float32BufferAttribute,
  Fog,
  Group,
  HemisphereLight,
  Line,
  LineDashedMaterial,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  type Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';

import { beachPoints } from './beach-layout';
import { createBenDinhPort } from './ben-dinh-port';
import { createBoat } from './boat';
import { ferryRoute, ISLAND_X } from './ferry-route';
import { createCano } from './cano';
import { CANO_LENGTH, canoRoutes } from './cano-layout';
import { createLySonIsland, shallowness } from './ly-son-island';
import { createSaKyPort } from './sa-ky-port';
import { createHarbor } from './harbor';
import { landmarks } from './landmarks';
import { createDaoBe } from './dao-be';
import { fitView } from './fit-view';
import { DAO_BE, daoBeBeach } from './dao-be-layout';
import { mergeStatic } from './merge-static';
import { overviewPoints } from './overview-points';
import { createClouds, createFishingBoats, createSky } from './seascape';
import { createSunShadow } from './sun-shadow';
import { SHIP_SCALE } from './ship-scale';
import { createShipWake } from './ship-wake';
import { createSurf } from './surf';
import type { Crossing, Voyage } from './timeline';
import { standUpright } from './upright';

export const sceneColorNames = [
  'sky',
  'sea',
  'foam',
  'sand',
  'shell',
  'grass',
  'rock',
  'soil',
  'wood',
  'white',
  'hull',
  'trim',
  'roof',
  'glass',
  'sun',
  'orange',
  'concrete',
  'tile',
  'forest',
  'shallow',
  'field',
  'straw',
  'zenith',
  'azure',
  'teal',
  'scrub',
  'crag',
  'pond',
] as const;

export type SceneColors = Record<(typeof sceneColorNames)[number], string>;

/** Thêm một khối dùng vật liệu chung theo màu vào `parent`. */
export type AddMesh = (
  parent: Object3D,
  geometry: BufferGeometry,
  color: keyof SceneColors,
  x?: number,
  y?: number,
  z?: number,
) => Mesh;

/** Vị trí một nhãn trên khung hình, tính theo tỉ lệ 0–1; `null` là đang ngoài khung. */
export type LabelPoint = { x: number; y: number } | null;

export type Labels = {
  saKy: LabelPoint;
  benDinh: LabelPoint;
  /** Ngay trên ca nô đang đậu ở Bến Đình, để đặt nút đi Đảo Bé. */
  cano: LabelPoint;
  /** Theo thứ tự của `landmarks`; chỉ hiện trong đoạn nhìn từ trên cao. */
  landmarks: LabelPoint[];
};

// Đường tàu chạy trên mặt biển: Sa Kỳ ở bên trái (đất liền), Lý Sơn ở bên phải.
const route = new CatmullRomCurve3(
  ferryRoute.map(([x, z]) => new Vector3(x, 0, z)),
  false,
  'centripetal',
);

const courseOf = (points: [number, number][]) =>
  new CatmullRomCurve3(
    points.map(([x, z]) => new Vector3(x + ISLAND_X, 0, z)),
    false,
    'centripetal',
  );
const canoCourses = {
  out: courseOf(canoRoutes.out),
  around: courseOf(canoRoutes.around),
  back: courseOf(canoRoutes.back),
  island: courseOf(canoRoutes.island),
};
const ferryDock = route.getPointAt(1);
const daoBeCenter = new Vector3(DAO_BE.x + ISLAND_X, 0.5, DAO_BE.z);
const islandCenter = new Vector3(33 + ISLAND_X, 0.5, -24);

const WAKE_COUNT = 40;
/** Hướng nhìn xuống khi bay lên cao, và phần khung hình dành cho cảnh (chừa chỗ cho nhãn). */
const OVERVIEW_DIRECTION = new Vector3(0.09, 1.37, 1);
const OVERVIEW_FILL = 0.86;
/** Cỡ vệt bọt của ca nô. */
const CANO_WAKE = 0.45;
/** Độ ngóc mũi (radian) khi chạy hết tốc. Ca nô nhẹ, lướt nên đuôi chìm, mũi cất cao hơn hẳn tàu. */
const SHIP_TRIM = 0.05;
const CANO_TRIM = 0.14;
/** Ca nô lướt thì cả thân nhích lên, để đuôi không chìm hẳn dưới sóng. */
const CANO_LIFT = 0.04;
const UP = new Vector3(0, 1, 0);

function waveHeight(x: number, z: number, time: number) {
  return (
    Math.sin(x * 0.45 + time * 1.3) * 0.12 +
    Math.sin(z * 0.62 + time * 1.7) * 0.09 +
    Math.sin((x + z) * 0.21 + time * 0.8) * 0.1
  );
}

/** Ném lỗi nếu trình duyệt không tạo được WebGL. */
export function createVoyageScene(canvas: HTMLCanvasElement, colors: SceneColors) {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

  const scene = new Scene();
  // Sương làm cảnh xa nhạt dần (phối cảnh khí quyển).
  const fog = new Fog(colors.sky, 35, 230);
  scene.fog = fog;

  const camera = new PerspectiveCamera(50, 1, 0.5, 900);

  const sunlight = new DirectionalLight(colors.white, 2.1);
  // Nắng mạnh hơn ánh sáng trời để vùng trong bóng tách khỏi vùng được chiếu.
  sunlight.position.set(-22, 24, 10);
  scene.add(sunlight, sunlight.target, new HemisphereLight(colors.sky, colors.sand, 1.3));
  const followShadow = createSunShadow(renderer, sunlight);

  // Vật liệu dùng chung theo màu, tạo một lần.
  const materials = new Map<string, MeshLambertMaterial>();
  function material(color: keyof SceneColors) {
    let found = materials.get(color);
    if (!found) {
      found = new MeshLambertMaterial({ color: colors[color], flatShading: true });
      materials.set(color, found);
    }
    return found;
  }

  function mesh(
    parent: Object3D,
    geometry: BufferGeometry,
    color: keyof SceneColors,
    x = 0,
    y = 0,
    z = 0,
  ) {
    const item = new Mesh(geometry, material(color));
    item.position.set(x, y, z);
    parent.add(item);
    return item;
  }

  // Biển: sẫm ở ngoài khơi, ngả xanh ngọc trên rạn nông quanh đảo.
  // Lưới sóng kéo về phía bắc đủ để phủ cả Đảo Bé.
  const seaGeometry = new PlaneGeometry(320, 250, 160, 125)
    .rotateX(-Math.PI / 2)
    .translate(55, 0, -30);
  const deep = new Color(colors.sea);
  const shallow = new Color(colors.shallow);
  const vertex = new Color();
  const seaPoints = seaGeometry.attributes.position!;
  const tints = Array.from({ length: seaPoints.count }, (_, index) =>
    vertex
      .lerpColors(
        deep,
        shallow,
        shallowness(seaPoints.getX(index) - ISLAND_X, seaPoints.getZ(index)),
      )
      .toArray(),
  );
  seaGeometry.setAttribute('color', new Float32BufferAttribute(tints.flat(), 3));
  const water = new MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const waves = new Mesh(seaGeometry, water);
  // Mặt biển phẳng nằm dưới lớp sóng, kéo ra tận chân trời.
  const flatSea = mesh(scene, new PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), 'sea', 40, -0.5);
  scene.add(waves);

  const { port, dispose: disposePort } = createSaKyPort(mesh, material, colors);
  scene.add(port);

  const { island, dispose: disposeIsland } = createLySonIsland(mesh, material);
  const { port: benDinh, dispose: disposeBenDinh } = createBenDinhPort(mesh, colors);
  // Đảo và cảng Bến Đình đặt ra xa để quãng đường trên biển đủ dài.
  const destination = new Group();
  destination.position.x = ISLAND_X;
  const { harbor, lighthouse } = createHarbor(mesh);
  const { daoBe, dispose: disposeDaoBe } = createDaoBe(mesh, material);
  daoBe.position.set(DAO_BE.x, 0, DAO_BE.z);
  destination.add(island, benDinh, harbor, lighthouse, daoBe);
  const surf = createSurf(beachPoints(), colors.foam);
  destination.add(surf.surf);
  const daoBeSurf = createSurf(daoBeBeach(), colors.foam);
  daoBeSurf.surf.position.set(DAO_BE.x, 0, DAO_BE.z);
  destination.add(daoBeSurf.surf);
  scene.add(destination);
  for (const group of [port, island, benDinh, harbor, lighthouse, daoBe]) mergeStatic(group);

  const { clouds, dispose: disposeClouds } = createClouds(colors);
  const { sky, dispose: disposeSky } = createSky(colors);
  const fishingBoats = createFishingBoats(mesh);
  scene.add(clouds, sky, fishingBoats);
  mergeStatic(fishingBoats);

  const { boat, dispose: disposeBoat } = createBoat(mesh, colors);
  boat.scale.setScalar(SHIP_SCALE);
  scene.add(boat);
  mergeStatic(boat);
  // Thêm sau khi gộp khối vì bọt nước chuyển động liên tục.
  const shipWake = createShipWake(colors.foam, SHIP_SCALE);
  boat.add(shipWake.spray);
  scene.add(shipWake.trail);

  const cano = createCano(mesh);
  scene.add(cano);
  mergeStatic(cano);

  // Vệt bọt sau đuôi ca nô: các đốm ở những vị trí tàu vừa đi qua.
  const foam = new CircleGeometry(0.5, 8).rotateX(-Math.PI / 2);
  const wake = Array.from({ length: WAKE_COUNT }, (_, index) => {
    const dot = new Mesh(
      foam,
      new MeshBasicMaterial({ color: colors.foam, transparent: true, depthWrite: false }),
    );
    dot.userData.age = (index + 1) / WAKE_COUNT;
    scene.add(dot);
    return dot;
  });

  // Đường hải trình nét đứt.
  const course = new Line(
    new BufferGeometry().setFromPoints(route.getSpacedPoints(300).map((p) => p.setY(0.4))),
    new LineDashedMaterial({ color: colors.foam, dashSize: 0.8, gapSize: 0.7 }),
  );
  course.computeLineDistances();
  scene.add(course);
  // Tuyến ca nô, cùng kiểu nét đứt.
  const canoLine = new Line(
    new BufferGeometry().setFromPoints(
      canoCourses.out.getSpacedPoints(300).map((p) => p.setY(0.4)),
    ),
    course.material,
  );
  canoLine.computeLineDistances();
  scene.add(canoLine);

  // Khối nhận ánh sáng thì vừa đổ bóng vừa hứng bóng; mặt biển chỉ hứng.
  scene.traverse((object) => {
    if (!(object instanceof Mesh) || Array.isArray(object.material)) return;
    if (!(object.material instanceof MeshLambertMaterial)) return;
    object.receiveShadow = true;
    object.castShadow = object !== waves && object !== flatSea;
  });

  const labelAnchors = {
    saKy: new Vector3(-28.4, 6.2, -4.6),
    benDinh: new Vector3(31 + ISLAND_X, 7.6, -11),
  };
  const landmarkAnchors = landmarks.map(({ x, y, z }) => new Vector3(x + ISLAND_X, y, z));
  const projected = new Vector3();
  const canoAnchor = new Vector3();
  function labelPoint(anchor: Vector3): LabelPoint {
    projected.copy(anchor).project(camera);
    const x = (projected.x + 1) / 2;
    const y = (1 - projected.y) / 2;
    const isVisible = projected.z < 1 && x > 0 && x < 1 && y > 0 && y < 1;
    return isVisible ? { x, y } : null;
  }

  const position = new Vector3();
  const tangent = new Vector3();
  const target = new Vector3();
  const side = new Vector3();
  const chaseTarget = new Vector3();
  const chaseCamera = new Vector3();
  const overviewTarget = new Vector3();
  const overviewCamera = new Vector3();
  const shipPoint = new Vector3();
  const framed = [
    ...overviewPoints.map((point) => point.clone().setX(point.x + ISLAND_X)),
    shipPoint,
  ];
  const viewTarget = new Vector3();
  const viewCamera = new Vector3();
  let aspect = 1;

  function resize(width: number, height: number) {
    if (width <= 0 || height <= 0) return;
    renderer.setSize(width, height, false);
    aspect = width / height;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  }

  /** Đặt tàu hoặc ca nô lên đường đi, nhấp nhô theo sóng; `position` và `tangent` được ghi lại. */
  function sail(
    vessel: Object3D,
    curve: CatmullRomCurve3,
    { distance, speed }: { distance: number; speed: number },
    time: number,
    trim = SHIP_TRIM,
    lift = 0,
  ) {
    curve.getPointAt(distance, position);
    curve.getTangentAt(distance, tangent);
    const y = waveHeight(position.x, position.z, time) * 0.7 + speed * lift;
    vessel.position.set(position.x, y, position.z);
    vessel.rotation.set(
      Math.sin(time * 1.6) * 0.035,
      Math.atan2(-tangent.z, tangent.x),
      Math.sin(time * 1.1) * 0.02 + speed * trim,
      'YXZ',
    );
  }

  function drawWake(
    curve: CatmullRomCurve3,
    { distance, speed }: { distance: number; speed: number },
    sternOffset: number,
    time: number,
    size: number,
  ) {
    const trail = (7 * size) / curve.getLength();
    const stern = sternOffset / curve.getLength();
    for (const dot of wake) {
      const age = dot.userData.age as number;
      const along = distance - age * trail - stern;
      dot.visible = speed > 0.02 && along > 0;
      if (!dot.visible) continue;
      curve.getPointAt(along, dot.position);
      curve.getTangentAt(along, side).cross(UP);
      // Hai nhánh bọt toả dần ra hai bên.
      dot.position.addScaledVector(
        side,
        size * (age * 1.6 + 0.2) * (Math.round(age * WAKE_COUNT) % 2 ? 1 : -1),
      );
      dot.position.y = waveHeight(dot.position.x, dot.position.z, time) + 0.08;
      dot.scale.setScalar(size * (0.5 + age));
      dot.material.opacity = (1 - age) * speed * 0.9;
    }
  }

  /** Trộn máy quay về một góc nhìn đứng yên theo trọng số `weight`. */
  function blendView(weight: number) {
    target.lerp(viewTarget, weight);
    camera.position.lerp(viewCamera, weight);
  }

  /** Góc nhìn bến Đảo Bé từ ngoài biển. */
  function viewDaoBe(narrow: number) {
    viewTarget.set(ISLAND_X + DAO_BE.x + 0.8, 0.5, DAO_BE.z + 9);
    viewCamera.set(ISLAND_X + DAO_BE.x + 3.5, 10 * narrow, DAO_BE.z + 9 + 14.5 * narrow);
  }

  /** Góc nhìn cảng Bến Đình, trùng với lúc tàu cao tốc đã cập bến. */
  function viewBenDinh(narrow: number) {
    const zoom = 1.08 * narrow;
    viewTarget.set(ferryDock.x + 3, 1.4, ferryDock.z - 6);
    viewCamera.set(-10, 8.7, 17).multiplyScalar(zoom).add(viewTarget);
  }

  /** Máy quay theo ca nô, hai đầu mỗi chặng chuyển mượt về góc nhìn bến. */
  function followCano({ leg, distance }: Crossing, narrow: number) {
    const leaving = 1 - MathUtils.smoothstep(distance, 0, 0.14);
    const arriving = MathUtils.smoothstep(distance, 0.82, 1);
    if (leg === 'around') {
      // Đứng phía ngoài ca nô nhìn vào, để đảo nằm phía sau.
      side.subVectors(position, daoBeCenter).setY(0).normalize();
      target.lerpVectors(position, daoBeCenter, 0.35).setY(0.8);
      camera.position
        .copy(position)
        .addScaledVector(side, 10 * narrow)
        .setY(6 * narrow);
      viewDaoBe(narrow);
      blendView(Math.max(leaving, arriving));
      return;
    }
    if (leg === 'island') {
      // Đứng phía ngoài ca nô nhìn vào đảo, hai đầu chặng là góc nhìn cảng.
      side.subVectors(position, islandCenter).setY(0).normalize();
      target.lerpVectors(position, islandCenter, 0.2).setY(0.8);
      camera.position
        .copy(position)
        .addScaledVector(side, 13 * narrow)
        .setY(8 * narrow);
      viewBenDinh(narrow);
      // Chặng này dài gấp mấy lần nên phần chuyển góc chỉ lấy một đoạn ngắn ở mỗi đầu.
      blendView(
        Math.max(
          1 - MathUtils.smoothstep(distance, 0, 0.07),
          MathUtils.smoothstep(distance, 0.92, 1),
        ),
      );
      return;
    }
    side.crossVectors(tangent, UP);
    target.copy(position).addScaledVector(tangent, 4).setY(0.8);
    camera.position
      .copy(position)
      .addScaledVector(tangent, -7 * narrow)
      .addScaledVector(side, -3 * narrow)
      .setY(3.6 * narrow);
    if (leg === 'out') {
      viewTarget.set(position.x, 0.6, position.z - 1);
      viewCamera.set(position.x + 2, 4 * narrow, position.z + 7.5 * narrow);
      blendView(leaving);
      viewDaoBe(narrow);
      blendView(arriving);
    } else {
      viewDaoBe(narrow);
      blendView(leaving);
      viewBenDinh(narrow);
      blendView(arriving);
    }
  }

  /** `crossing` khác `null` khi khách đã bấm đi Đảo Bé. */
  function render(voyage: Voyage, time: number, crossing: Crossing | null): Labels {
    const seaPositions = seaGeometry.attributes.position!;
    for (let index = 0; index < seaPositions.count; index++) {
      seaPositions.setY(
        index,
        waveHeight(seaPositions.getX(index), seaPositions.getZ(index), time),
      );
    }
    seaPositions.needsUpdate = true;

    const canoCourse = canoCourses[crossing?.leg ?? 'out'];
    sail(cano, canoCourse, crossing ?? { distance: 0, speed: 0 }, time, CANO_TRIM, CANO_LIFT);
    sail(boat, route, voyage, time);
    drawWake(canoCourse, crossing ?? { distance: 0, speed: 0 }, CANO_LENGTH / 2, time, CANO_WAKE);
    shipWake.update(route, voyage, time, waveHeight);

    clouds.position.x = Math.sin(time * 0.05) * 6;
    surf.update(time);
    daoBeSurf.update(time);

    // Ở hai cảng máy quay nhìn mạn tàu cho rõ. Ra khơi thì hạ thấp phía sau đuôi, nhìn về
    // chân trời để thấy đảo lớn dần.
    const d = voyage.distance;
    const chase = MathUtils.smoothstep(d, 0.03, 0.18) * (1 - MathUtils.smoothstep(d, 0.8, 0.96));
    const atSaKy = Math.max(0, 1 - d / 0.1);
    const atBenDinh = Math.max(0, (d - 0.85) / 0.15);
    // Khung hẹp thì lùi thêm để vẫn thấy cả tàu lẫn cảng.
    const narrow = Math.max(1, 1.35 / aspect);
    const zoom = (0.86 + atSaKy * 0.22 + atBenDinh * 0.22) * narrow;
    target.set(
      position.x + 2 - atSaKy * 2 + atBenDinh,
      1.4,
      position.z - 2 - atSaKy * 2.5 - atBenDinh * 4,
    );
    camera.position.set(
      target.x - (10 - atSaKy * 3) * zoom,
      target.y + (5.2 + atSaKy * 3 + atBenDinh * 3.5) * zoom,
      target.z + (15 + atSaKy * 2 + atBenDinh * 2) * zoom,
    );
    chaseTarget.set(position.x + 7, 1.2, position.z - 1.8);
    chaseCamera.set(position.x - 9 * narrow, 3.5 * narrow, position.z + 4.5 * narrow);
    target.lerp(chaseTarget, chase);
    camera.position.lerp(chaseCamera, chase);
    // Gần tới đảo thì bay lên cao nhìn toàn cảnh năm ngọn núi lửa, rồi hạ xuống cảng.
    const overview = crossing
      ? 0
      : MathUtils.smoothstep(d, 0.74, 0.83) * (1 - MathUtils.smoothstep(d, 0.94, 0.999));
    if (overview > 0) {
      // Lùi vừa đủ để thấy cả tàu, Đảo Lớn và Đảo Bé ở mọi tỉ lệ khung.
      shipPoint.copy(boat.position).setY(1.5);
      fitView(framed, OVERVIEW_DIRECTION, camera, OVERVIEW_FILL, overviewTarget, overviewCamera);
    }
    // Nhìn từ cao thì đẩy sương ra xa để đảo không bị mờ.
    fog.near = 35 + overview * 135;
    fog.far = 230 + overview * 220;
    target.lerp(overviewTarget, overview);
    camera.position.lerp(overviewCamera, overview);
    if (crossing) {
      // Đưa `position` và `tangent` về ca nô rồi quay theo nó.
      sail(cano, canoCourse, crossing, time, CANO_TRIM, CANO_LIFT);
      followCano(crossing, narrow);
    }
    camera.lookAt(target);
    sky.position.copy(camera.position);
    standUpright(lighthouse, camera);
    // Vùng có bóng đi theo điểm đang nhìn, nhìn từ cao thì mở rộng ra cả đảo.
    followShadow(target, MathUtils.lerp(40, 90, overview));

    renderer.render(scene, camera);
    const isOverview = overview > 0.6;
    return {
      saKy: crossing ? null : labelPoint(labelAnchors.saKy),
      // Đi quanh Đảo Bé thì cảng Bến Đình ở quá xa, nhãn chỉ gây nhầm.
      benDinh: isOverview || crossing?.leg === 'around' ? null : labelPoint(labelAnchors.benDinh),
      // Ca nô đang đậu chờ khách bấm thì mới cần điểm neo cho nút.
      cano:
        !crossing || crossing.phase === 'landed'
          ? labelPoint(canoAnchor.copy(cano.position).setY(1.3))
          : null,
      landmarks: landmarkAnchors.map((anchor, index) =>
        isOverview || (crossing?.phase === 'landed' && landmarks[index]!.name === 'Đảo Bé')
          ? labelPoint(anchor)
          : null,
      ),
    };
  }

  function dispose() {
    scene.traverse((object) => {
      if (object instanceof Mesh || object instanceof Line) object.geometry.dispose();
    });
    materials.forEach((item) => item.dispose());
    for (const dot of wake) dot.material.dispose();
    shipWake.dispose();
    course.material.dispose();
    disposeBoat();
    disposePort();
    disposeIsland();
    disposeDaoBe();
    disposeBenDinh();
    water.dispose();
    sunlight.dispose();
    surf.dispose();
    daoBeSurf.dispose();
    disposeClouds();
    disposeSky();
    renderer.dispose();
  }

  return { resize, render, dispose };
}
