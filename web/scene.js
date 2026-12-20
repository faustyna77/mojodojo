import * as THREE from 'three';

export function createPiano(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor(0x000000, 0);
  container.append(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-6, 6, 3, -3, 0.1, 100);
  camera.position.set(0, 9.5, 10.8);
  camera.lookAt(0, 0, 0);
  scene.add(new THREE.HemisphereLight(0xfff9eb, 0x557c79, 3));
  const light = new THREE.DirectionalLight(0xffffff, 4);
  light.position.set(-4, 9, 5); light.castShadow = true;
  light.shadow.mapSize.set(2048, 2048);
  Object.assign(light.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  light.shadow.normalBias = 0.025;
  scene.add(light);
  const material = (color, roughness = 0.4) => new THREE.MeshStandardMaterial({ color, roughness });
  const mesh = (w, h, d, mat, x, y, z) => {
    const object = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    object.position.set(x, y, z); object.castShadow = true; object.receiveShadow = true;
    scene.add(object); return object;
  };
  const wood = material(0x233d39);
  mesh(9.4, 0.62, 4.5, wood, 0, -0.3, 0);
  mesh(9.4, 0.52, 0.8, wood, 0, 0.23, -1.85);
  mesh(0.36, 0.48, 3.8, wood, -4.5, 0.15, 0.15);
  mesh(0.36, 0.48, 3.8, wood, 4.5, 0.15, 0.15);
  mesh(8.65, 0.035, 0.055, material(0xd0a361, 0.25), 0, 0.51, -1.43);
  const keys = [];
  const whites = [0, 2, 4, 5, 7, 9, 11, 12];
  whites.forEach((note, i) => {
    const key = mesh(1.035, 0.24, 3.25, material(0xf7f1df), (i - 3.5) * 1.07, 0.15, 0.25);
    key.userData = { note, baseY: 0.15, black: false }; keys.push(key);
  });
  [[1, 0], [3, 1], [6, 3], [8, 4], [10, 5]].forEach(([note, after]) => {
    const key = mesh(0.62, 0.32, 1.98, material(0x172221), (after - 3) * 1.07, 0.41, -0.36);
    key.userData = { note, baseY: 0.41, black: true }; keys.push(key);
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0.15 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.65; floor.receiveShadow = true; scene.add(floor);
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const resize = new ResizeObserver(() => {
    const { width, height } = container.getBoundingClientRect();
    renderer.setSize(width, height);
    const aspect = width / Math.max(height, 1);
    const halfHeight = Math.max(1.8, 5.2 / aspect);
    camera.left = -halfHeight * aspect;
    camera.right = halfHeight * aspect;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.updateProjectionMatrix();
  });
  resize.observe(container);
  renderer.setAnimationLoop(() => renderer.render(scene, camera));
  return {
    canvas: renderer.domElement,
    hit(event) {
      const box = renderer.domElement.getBoundingClientRect();
      pointer.set((event.clientX - box.left) / box.width * 2 - 1, -(event.clientY - box.top) / box.height * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(keys)[0];
      if (!hit) return null;
      return { note: hit.object.userData.note, level: THREE.MathUtils.clamp((hit.point.z + 1.4) / 3.3, 0.15, 1) };
    },
    update(levels) {
      for (const key of keys) {
        const level = levels.get(key.userData.note) || 0;
        key.position.y = key.userData.baseY - level * 0.12;
        key.material.color.set(level ? (key.userData.black ? 0x477f67 : 0xb7d8a1) : (key.userData.black ? 0x172221 : 0xf7f1df));
      }
    },
  };
}
