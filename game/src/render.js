// EMBERGARDEN — render.js. The golden-hour garden in 3D: low warm sun with
// real shadows, distance haze over a valley town, a walled hillside plot,
// a cream cottage, terracotta paths, and twelve beds as the hero.
import { PALETTE, FIXED_SEED, mulberry32 } from './config.js';
import { buildBed } from './plants.js';
import { buildGardener, buildSpray, buildBasket } from './gardener.js';

function material(color, rough = 0.8, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.0, ...extra });
}
function box(w, h, d, color, rough, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material(color, rough));
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

// Build the whole scene from a save state. Returns the handles the shots
// and the main loop need: camera, gardener, spray, and per-bed groups.
export function buildScene(save) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PALETTE.sky);
  scene.fog = new THREE.Fog(PALETTE.haze, 34, 95);

  const camera = new THREE.PerspectiveCamera(50, 1280 / 800, 0.1, 220);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(1280, 800);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
  else if ('outputEncoding' in renderer) renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  // Low golden sun from the west, long shadows across the beds.
  const sun = new THREE.DirectionalLight(0xffb36b, 2.6);
  sun.position.set(-22, 13, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -20; sun.shadow.camera.right = 20;
  sun.shadow.camera.top = 20; sun.shadow.camera.bottom = -20;
  sun.shadow.camera.far = 70;
  sun.shadow.bias = -0.0004;
  scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xffd9a0, 0x4a6a35, 0.85));
  const bounce = new THREE.DirectionalLight(0xffe0b0, 0.35);
  bounce.position.set(14, 8, -12);
  scene.add(bounce);

  // The sun itself, low over the valley.
  const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(3.2, 32),
    new THREE.MeshBasicMaterial({ color: PALETTE.sunCore, fog: false }));
  sunDisc.position.set(-55, 16, -60);
  sunDisc.lookAt(0, 4, 0);
  scene.add(sunDisc);
  const sunGlow = new THREE.Mesh(new THREE.CircleGeometry(6.5, 32),
    new THREE.MeshBasicMaterial({ color: PALETTE.sun, transparent: true, opacity: 0.35, fog: false }));
  sunGlow.position.set(-55, 16, -61);
  sunGlow.lookAt(0, 4, 0);
  scene.add(sunGlow);

  // Hillside grass, big and gently sloped toward the valley.
  const ground = new THREE.Mesh(new THREE.CircleGeometry(90, 40),
    material(PALETTE.grass, 0.95));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.02;
  ground.receiveShadow = true;
  scene.add(ground);
  const rng = mulberry32(FIXED_SEED);
  for (let i = 0; i < 14; i++) {
    const patch = new THREE.Mesh(new THREE.CircleGeometry(1.5 + rng() * 3, 12),
      material(rng() > 0.5 ? PALETTE.grassDark : 0x6db254, 0.95));
    patch.rotation.x = -Math.PI / 2;
    patch.position.set((rng() - 0.5) * 44, 0.0, (rng() - 0.5) * 40 - 4);
    patch.receiveShadow = true;
    scene.add(patch);
  }

  // Terracotta paths between the bed rows and to the cottage door.
  for (const z of [-2.6, 0.2, 3.0]) {
    const path = box(15.5, 0.06, 0.9, PALETTE.path, 0.95, 0, 0.03, z);
    path.castShadow = false;
    scene.add(path);
  }
  const walk = box(0.9, 0.06, 7, PALETTE.path, 0.95, -6.2, 0.03, -5.5);
  walk.castShadow = false;
  scene.add(walk);

  // The twelve beds: 3 rows x 4, planted from the shared save state.
  const bedGroups = [];
  const bedPositions = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      const x = (c - 1.5) * 3.8;
      const z = (r - 1) * 2.8;
      const bed = buildBed(save.beds[r * 4 + c], r * 4 + c);
      bed.position.set(x, 0, z);
      scene.add(bed);
      bedGroups.push(bed);
      bedPositions.push(new THREE.Vector3(x, 0, z));
    }
  }

  // Stone wall around the garden, low enough to see the valley over it.
  const wall = material(PALETTE.wall, 0.95);
  for (const [w, d, x, z] of [[17, 0.5, 0, -6.4], [17, 0.5, 0, 6.4], [0.5, 13.3, -8.5, 0], [0.5, 13.3, 8.5, 0]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.65, d), wall);
    m.position.set(x, 0.32, z);
    m.castShadow = true; m.receiveShadow = true;
    scene.add(m);
  }

  // Cream cottage with a terracotta pyramid roof, back-left of the beds.
  const cottage = new THREE.Group();
  cottage.add(box(3.4, 2.2, 2.8, PALETTE.cottage, 0.85, 0, 1.1, 0));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.9, 1.4, 4), material(PALETTE.roof, 0.8));
  roof.position.y = 2.9;
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.25, 1, 1.05);
  roof.castShadow = true;
  cottage.add(roof);
  cottage.add(box(0.7, 1.2, 0.1, 0x5a3a22, 0.8, 0, 0.6, 1.42));
  cottage.add(box(0.6, 0.6, 0.1, 0xffe9a8, 0.4, -1.0, 1.4, 1.42));
  cottage.add(box(0.6, 0.6, 0.1, 0xffe9a8, 0.4, 1.0, 1.4, 1.42));
  cottage.position.set(-7.4, 0, -4.8);
  scene.add(cottage);

  // Market stall at the right edge: striped awning, baskets, a sign.
  const stall = new THREE.Group();
  stall.add(box(2.6, 0.12, 1.6, 0x8a5a30, 0.85, 0, 1.05, 0));
  for (let i = 0; i < 4; i++) {
    stall.add(box(0.65, 0.06, 1.7, i % 2 ? 0xf3e3c2 : 0xc0392b, 0.8, -0.97 + i * 0.65, 1.55, 0));
  }
  for (const x of [-1.2, 1.2]) for (const z of [-0.7, 0.7]) {
    stall.add(box(0.12, 1.5, 0.12, 0x6b4423, 0.85, x, 0.75, z));
  }
  stall.add(box(2.2, 0.5, 1.2, 0x6b4423, 0.85, 0, 0.55, 0));
  stall.position.set(7.2, 0, -4.2);
  scene.add(stall);

  // Valley town far below, hazed by the fog: rooftops and warm windows.
  const townRng = mulberry32(FIXED_SEED + 7);
  for (let i = 0; i < 26; i++) {
    const w = 1.5 + townRng() * 2.5;
    const h = 1 + townRng() * 2.2;
    const house = box(w, h, w, townRng() > 0.5 ? 0xe8d9b0 : 0xd9b48a, 0.9,
      (townRng() - 0.5) * 70, h / 2 - 6, -28 - townRng() * 30);
    house.castShadow = false;
    scene.add(house);
  }
  // Hills on the horizon.
  for (const [x, z, r] of [[-38, -45, 22], [0, -55, 28], [38, -48, 24], [-52, -10, 18], [52, -14, 20]]) {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), material(0x5a8a4a, 1.0));
    hill.scale.y = 0.32;
    hill.position.set(x, -1.5, z);
    scene.add(hill);
  }
  // A few trees around the wall.
  for (const [x, z] of [[-7.9, 5.6], [8.3, -5.8], [-8.3, -0.5], [8.3, 1.0]]) {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.6, 8), material(0x6b4423, 0.95));
    trunk.position.y = 0.8;
    trunk.castShadow = true;
    tree.add(trunk);
    for (const [ox, oy, oz, s] of [[0, 2.1, 0, 1.1], [0.6, 1.7, 0.2, 0.75], [-0.55, 1.8, -0.15, 0.7]]) {
      const blob = new THREE.Mesh(new THREE.SphereGeometry(s, 10, 8), material(0x3f7d33, 0.85));
      blob.position.set(ox, oy, oz);
      blob.castShadow = true;
      tree.add(blob);
    }
    tree.position.set(x, 0, z);
    tree.scale.setScalar(0.8);
    scene.add(tree);
  }
  // Clouds: flat white clusters drifting in the warm sky.
  for (let i = 0; i < 5; i++) {
    const cloud = new THREE.Group();
    for (let j = 0; j < 4; j++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(1.6 + rng() * 1.4, 10, 8),
        new THREE.MeshBasicMaterial({ color: 0xffe8cc, transparent: true, opacity: 0.85, fog: false }));
      puff.position.set(j * 1.8 - 2.5, rng() * 0.5, 0);
      puff.scale.y = 0.45;
      cloud.add(puff);
    }
    cloud.position.set(-30 + i * 16, 18 + rng() * 5, -45 - rng() * 10);
    scene.add(cloud);
  }

  // The gardener, mid-water beside the front sunflower bed.
  const gardener = buildGardener();
  gardener.position.set(2.1, 0, 4.6);
  gardener.rotation.y = Math.PI;
  scene.add(gardener);
  const spray = buildSpray();
  spray.position.set(2.1, 0, 4.6);
  spray.rotation.y = Math.PI;
  scene.add(spray);

  // Harvest basket by the sunflower beds.
  const basket = buildBasket();
  basket.position.set(4.4, 0, 4.4);
  scene.add(basket);

  // Drifting pollen, frozen at seeded spots in shot mode.
  const pollenGeo = new THREE.BufferGeometry();
  const pollenPos = new Float32Array(120 * 3);
  for (let i = 0; i < 120; i++) {
    pollenPos[i * 3] = (rng() - 0.5) * 24;
    pollenPos[i * 3 + 1] = 0.5 + rng() * 4;
    pollenPos[i * 3 + 2] = (rng() - 0.5) * 16;
  }
  pollenGeo.setAttribute('position', new THREE.BufferAttribute(pollenPos, 3));
  const pollen = new THREE.Points(pollenGeo, new THREE.PointsMaterial({
    color: 0xffe9a8, size: 0.06, transparent: true, opacity: 0.6,
  }));
  scene.add(pollen);

  return { scene, camera, renderer, sun, gardener, spray, basket, bedGroups, bedPositions, pollen };
}

// Camera presets: each shot is a real camera move in the same garden.
export const CAMERAS = {
  cover:   { pos: [10.5, 6.0, 12.5], look: [-0.5, 0.6, -1.0] },
  water:   { pos: [4.6, 3.0, 8.8],   look: [1.9, 0.4, 2.8] },
  harvest: { pos: [7.0, 4.2, 10.0],  look: [0.0, 0.8, 0.0] },
  proof:   { pos: [9.0, 8.5, 14.5],  look: [0, 0.5, -1.0] },
  play:    { pos: [10.5, 8.0, 13.0], look: [0, 0.5, -0.5] },
};

export function setCamera(camera, name) {
  const c = CAMERAS[name] || CAMERAS.play;
  camera.position.set(...c.pos);
  camera.lookAt(...c.look);
}
