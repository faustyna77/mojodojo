import * as THREE from 'three';

const WHITE = 0xf7f1df, BLACK = 0x141c1b, WHITE_ON = 0xb7d8a1, BLACK_ON = 0x477f67;

export function createPiano(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor(0x000000, 0);
  container.append(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
  scene.add(new THREE.HemisphereLight(0xfff9eb, 0x55706c, 2.4));
  const light = new THREE.DirectionalLight(0xffffff, 2.8);
  light.position.set(5, 11, 8); light.castShadow = true;
  light.shadow.mapSize.set(2048, 2048);
  Object.assign(light.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, far: 40 });
  light.shadow.normalBias = 0.025;
  scene.add(light);

  const material = (color, roughness = 0.4, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const lacquer = material(0x1d3733, 0.18, 0.25);
  const gold = material(0xc99a55, 0.3, 0.7);
  const felt = material(0x7c2732, 0.9);
  const model = new THREE.Group(); scene.add(model);
  const add = (geometry, mat, x = 0, y = 0, z = 0, parent = model) => {
    const object = new THREE.Mesh(geometry, mat);
    object.position.set(x, y, z); object.castShadow = true; object.receiveShadow = true;
    parent.add(object); return object;
  };
  const box = (w, h, d, mat, x, y, z, parent) => add(new THREE.BoxGeometry(w, h, d), mat, x, y, z, parent);

  // Grand piano outline seen from above: x = width, shape y = distance behind the keys.
  const outline = (inset = 0) => {
    const s = new THREE.Shape();
    const l = -4.7 + inset, r = 4.7 - inset, front = 1.5 + inset, back = 6.4 - inset;
    s.moveTo(l, front); s.lineTo(r, front); s.lineTo(r, 2.7);
    s.bezierCurveTo(r, 4, 1.4 - inset, 3.6, 1.2 - inset, 5);
    s.bezierCurveTo(1 - inset, back, -0.6, back, -1.8, back);
    s.bezierCurveTo(-3.6, back, l, back - 0.4, l, 4.8);
    s.closePath(); return s;
  };
  const slab = (shape, height, mat, y, parent) => {
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false, curveSegments: 32 });
    geometry.rotateX(-Math.PI / 2);
    return add(geometry, mat, 0, y, 0, parent);
  };

  // Case: bottom board, raised rim, cast-iron plate and strings.
  slab(outline(), 0.25, lacquer, -0.75);
  const rim = outline(); rim.holes.push(outline(0.22));
  slab(rim, 0.95, lacquer, -0.5);
  slab(outline(0.22), 0.08, material(0x8a6a38, 0.45, 0.5), -0.5);
  for (let i = 0; i < 30; i++) {
    const x = -4.1 + i * 0.19;
    const length = x < -1.8 ? 4.3 : THREE.MathUtils.lerp(4.3, 0.8, (x + 1.8) / 3.5);
    box(0.022, 0.022, length, gold, x, -0.3, -1.85 - length / 2);
  }
  box(8.6, 0.12, 0.25, felt, 0, -0.2, -1.95);

  // Keyboard bed, cheek blocks, fallboard and front rail.
  box(9.4, 0.5, 3, lacquer, 0, -0.5, 0);
  box(0.42, 0.75, 3, lacquer, -4.49, 0.05, 0);
  box(0.42, 0.75, 3, lacquer, 4.49, 0.05, 0);
  box(9.4, 0.75, 0.3, lacquer, 0, 0.1, -1.53);
  box(8.56, 0.04, 0.08, felt, 0, 0.14, -1.36);
  box(9.4, 0.04, 0.04, gold, 0, -0.27, 1.51);

  // Music stand.
  const stand = new THREE.Group(); stand.position.set(0, 0.5, -2.1); stand.rotation.x = -0.28; model.add(stand);
  box(3.8, 1.15, 0.09, lacquer, 0, 0.6, 0, stand);
  box(2.5, 0.85, 0.02, material(0xf4ecd6, 0.8), 0, 0.66, 0.06, stand);
  for (const dy of [0.42, 0.66, 0.9]) box(2.1, 0.018, 0.01, material(0x6d6a5c), 0, dy, 0.078, stand);
  box(3.8, 0.09, 0.22, gold, 0, 0.06, 0.09, stand);

  // Open lid, hinged along the straight left side, with its prop.
  const lidAngle = 0.4;
  const lid = new THREE.Group(); lid.position.set(-4.7, 0.47, 0); lid.rotation.z = lidAngle; model.add(lid);
  const lidShape = outline(); // Only the part behind the music stand lifts.
  lidShape.curves[0].v1.y = lidShape.curves[0].v2.y = 2.5;
  lidShape.curves[1].v1.y = 2.5; lidShape.curves[5].v2.set(-4.7, 2.5);
  slab(lidShape, 0.11, lacquer, 0, lid).position.x = 4.7;
  const propX = 3.9, propTop = 0.47 + Math.sin(lidAngle) * (propX + 4.7);
  const hingeX = -4.7 + Math.cos(lidAngle) * (propX + 4.7);
  box(0.09, propTop - 0.4, 0.09, gold, hingeX, (propTop + 0.4) / 2, -2.75);

  // Legs, casters and pedals.
  for (const [x, z] of [[-4.2, 0.4], [4.2, 0.4], [-1.8, -5.4]]) {
    add(new THREE.CylinderGeometry(0.3, 0.17, 2.8, 24), lacquer, x, -2.15, z);
    add(new THREE.SphereGeometry(0.17, 20, 14), gold, x, -3.65, z);
  }
  for (const x of [-0.3, 0.3]) box(0.09, 2.5, 0.09, lacquer, x, -2, -0.5);
  box(1.3, 0.35, 0.5, lacquer, 0, -3.35, -0.5);
  for (const x of [-0.35, 0, 0.35]) box(0.16, 0.08, 0.6, gold, x, -3.4, 0);

  // Keys pivot at their rear edge, like the real thing.
  const keys = [];
  const key = (note, black, x) => {
    const length = black ? 1.75 : 2.75, height = black ? 0.34 : 0.3;
    const pivot = new THREE.Group(); pivot.position.set(x, black ? 0.24 : 0, -1.32); model.add(pivot);
    const object = box(black ? 0.6 : 1.035, height, length, material(black ? BLACK : WHITE, black ? 0.2 : 0.3), 0, 0, length / 2, pivot);
    object.userData = { note, black, pivot, length }; keys.push(object);
  };
  [0, 2, 4, 5, 7, 9, 11, 12].forEach((note, i) => key(note, false, (i - 3.5) * 1.07));
  [[1, 0], [3, 1], [6, 3], [8, 4], [10, 5]].forEach(([note, after]) => key(note, true, (after - 3) * 1.07));

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0.2 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -3.83; floor.receiveShadow = true; scene.add(floor);

  // Every mesh corner, used to frame the whole instrument from any angle.
  model.updateMatrixWorld(true);
  const corners = [];
  model.traverse(object => {
    if (!object.isMesh) return;
    object.geometry.computeBoundingBox();
    const { min, max } = object.geometry.boundingBox;
    for (const x of [min.x, max.x]) for (const y of [min.y, max.y]) for (const z of [min.z, max.z]) {
      corners.push(new THREE.Vector3(x, y, z).applyMatrix4(object.matrixWorld));
    }
  });
  const center = new THREE.Box3().setFromPoints(corners).getCenter(new THREE.Vector3());

  let azimuth = -0.38, elevation = 0.62;
  const frame = () => {
    const back = new THREE.Vector3().setFromSphericalCoords(1, Math.PI / 2 - elevation, azimuth);
    const right = new THREE.Vector3(0, 1, 0).cross(back).normalize();
    const up = back.clone().cross(right);
    const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 0.96;
    const tanH = tanV * camera.aspect;
    const p = new THREE.Vector3();
    let distance = 0;
    for (const corner of corners) {
      p.subVectors(corner, center);
      distance = Math.max(distance, p.dot(back) + Math.max(Math.abs(p.dot(right)) / tanH, Math.abs(p.dot(up)) / tanV));
    }
    camera.position.copy(center).addScaledVector(back, distance);
    camera.lookAt(center);
    camera.updateMatrixWorld();
  };

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const resize = new ResizeObserver(() => {
    const { width, height } = container.getBoundingClientRect();
    renderer.setSize(width, height);
    camera.aspect = width / Math.max(height, 1);
    camera.updateProjectionMatrix();
    frame();
  });
  resize.observe(container);
  renderer.setAnimationLoop(() => renderer.render(scene, camera));

  // Screen position of a key's front half, for browser tests.
  renderer.domElement.keyPoint = note => {
    const target = keys.find(k => k.userData.note === note);
    const { black, length } = target.userData;
    const p = target.localToWorld(new THREE.Vector3(0, 0.18, length * (black ? 0.2 : 0.4))).project(camera);
    const rect = renderer.domElement.getBoundingClientRect();
    return { x: rect.left + (p.x + 1) / 2 * rect.width, y: rect.top + (1 - p.y) / 2 * rect.height };
  };

  return {
    canvas: renderer.domElement,
    hit(event) {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObject(model, true)[0];
      if (!hit || hit.object.userData.note === undefined) return null;
      const depth = (hit.point.z + 1.32) / hit.object.userData.length;
      return { note: hit.object.userData.note, level: THREE.MathUtils.clamp(depth, 0.15, 1) };
    },
    rotate(dx, dy) {
      azimuth = THREE.MathUtils.clamp(azimuth - dx * 0.008, -1.2, 1.2);
      elevation = THREE.MathUtils.clamp(elevation + dy * 0.006, 0.3, 1.25);
      frame();
    },
    update(levels) {
      for (const object of keys) {
        const { note, black, pivot } = object.userData;
        const level = levels.get(note) || 0;
        pivot.rotation.x = level * 0.055;
        object.material.color.set(level ? (black ? BLACK_ON : WHITE_ON) : (black ? BLACK : WHITE));
      }
    },
  };
}
