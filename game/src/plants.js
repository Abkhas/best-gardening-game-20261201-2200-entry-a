// EMBERGARDEN — plants.js. Every crop reads at a glance at every stage:
// sprout (two leaves), bush (full leaves), flowering (buds), fruiting
// (the fruit itself, big and coloured). A bed's crop is never a mystery.
import { CROPS } from './config.js';
import { soilColor, soilRoughness, isWet } from './soil.js';

function mat(color, rough = 0.7, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.0, ...extra });
}
function leafGeo() {
  // One flattened leaf: a sphere squashed flat and stretched long.
  const g = new THREE.SphereGeometry(0.22, 8, 6);
  g.scale(1.4, 0.25, 0.7);
  return g;
}
const LEAF_GEO = leafGeo();

function addLeaf(group, material, x, y, z, ry, tilt) {
  const leaf = new THREE.Mesh(LEAF_GEO, material);
  leaf.position.set(x, y, z);
  leaf.rotation.set(tilt, ry, 0);
  leaf.castShadow = true;
  group.add(leaf);
  return leaf;
}

function stem(material, h, r = 0.05) {
  const s = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.4, h, 8), material);
  s.position.y = h / 2;
  s.castShadow = true;
  return s;
}

function fruitBall(color, r, x, y, z) {
  const f = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mat(color, 0.35));
  f.position.set(x, y, z);
  f.castShadow = true;
  return f;
}

// Build one plant of `crop` at growth `stage` (1-4). Returns a Group
// standing on the soil at the origin, about one bed-cell wide.
export function buildPlant(crop, stage) {
  const cfg = CROPS[crop];
  const g = new THREE.Group();
  const leafMat = mat(cfg.leaf, 0.6);
  const stemMat = mat(0x3d7a2e, 0.7);

  if (stage <= 1) {
    // Sprout: two small leaves, just broken the soil.
    g.add(stem(stemMat, 0.16, 0.03));
    addLeaf(g, leafMat, -0.09, 0.18, 0, 0.4, 0.5);
    addLeaf(g, leafMat, 0.09, 0.18, 0, Math.PI - 0.4, -0.5);
    return g;
  }
  if (stage === 2) {
    // Bush: a stem ringed with full leaves.
    g.add(stem(stemMat, 0.45));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addLeaf(g, leafMat, Math.cos(a) * 0.22, 0.42, Math.sin(a) * 0.22, -a, 0.35);
    }
    addLeaf(g, leafMat, 0, 0.55, 0, 0.8, 0.9);
    return g;
  }
  if (stage === 3) {
    // Flowering: bush plus coloured buds.
    g.add(stem(stemMat, 0.55));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addLeaf(g, leafMat, Math.cos(a) * 0.26, 0.5, Math.sin(a) * 0.26, -a, 0.3);
    }
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      g.add(fruitBall(cfg.flower, 0.09, Math.cos(a) * 0.2, 0.62, Math.sin(a) * 0.2));
    }
    return g;
  }
  // Stage 4 — fruiting, one shape per crop so the harvest reads at once.
  if (crop === 'sunflower') {
    g.add(stem(stemMat, 1.25, 0.07));
    addLeaf(g, leafMat, -0.2, 0.7, 0, 0.5, 0.4);
    addLeaf(g, leafMat, 0.2, 0.9, 0, Math.PI - 0.5, -0.4);
    const head = new THREE.Group();
    head.position.y = 1.35;
    head.rotation.z = 0.35;
    const centre = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.08, 14),
      mat(0x5a3410, 0.9));
    centre.rotation.x = Math.PI / 2;
    head.add(centre);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.34, 4),
        mat(0xffc21c, 0.5, { emissive: 0x664400, emissiveIntensity: 0.4 }));
      petal.position.set(Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0);
      petal.rotation.z = a - Math.PI / 2;
      head.add(petal);
    }
    head.children.forEach((c) => { c.castShadow = true; });
    g.add(head);
    return g;
  }
  if (crop === 'carrot') {
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 0.16;
      g.add(stem(stemMat, 0.4, 0.035)).position.set(x, 0, 0);
      addLeaf(g, leafMat, x, 0.42, 0, i * 1.1, 0.5);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 8), mat(0xe8722a, 0.5));
      tip.rotation.x = Math.PI;
      tip.position.set(x, 0.06, 0.05);
      tip.castShadow = true;
      g.add(tip);
    }
    return g;
  }
  if (crop === 'pumpkin') {
    g.add(stem(stemMat, 0.3, 0.06));
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      addLeaf(g, leafMat, Math.cos(a) * 0.3, 0.3, Math.sin(a) * 0.3, -a, 0.25);
    }
    g.add(fruitBall(0xe07b1f, 0.3, 0.25, 0.2, 0.1));
    g.add(fruitBall(0xe07b1f, 0.22, -0.28, 0.16, -0.12));
    return g;
  }
  if (crop === 'strawberry') {
    g.add(stem(stemMat, 0.35, 0.04));
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      addLeaf(g, leafMat, Math.cos(a) * 0.2, 0.32, Math.sin(a) * 0.2, -a, 0.35);
    }
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.3;
      g.add(fruitBall(0xe8324a, 0.09, Math.cos(a) * 0.24, 0.18, Math.sin(a) * 0.24));
    }
    return g;
  }
  // Tomato: a bush hung with red fruit.
  g.add(stem(stemMat, 0.6, 0.05));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    addLeaf(g, leafMat, Math.cos(a) * 0.26, 0.52, Math.sin(a) * 0.26, -a, 0.3);
  }
  g.add(fruitBall(0xd23c22, 0.13, 0.2, 0.45, 0.1));
  g.add(fruitBall(0xd23c22, 0.12, -0.18, 0.5, -0.08));
  g.add(fruitBall(0xe8603c, 0.11, 0.05, 0.58, 0.2));
  g.add(fruitBall(0xd23c22, 0.12, -0.05, 0.4, -0.22));
  return g;
}

// A ready crop glows: a warm ring on the soil marks it READY to harvest.
export function readyRing() {
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.045, 8, 24),
    new THREE.MeshStandardMaterial({ color: 0xffd23e, emissive: 0xaa7700, emissiveIntensity: 0.9, roughness: 0.4 }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.03;
  return ring;
}

// One raised bed: wooden frame, soil top (wet dark / dry pale), and the
// plants growing in it. Dry beds get pale crack strips on the soil.
export function buildBed(bed, index) {
  const group = new THREE.Group();
  const frame = mat(0x6b4423, 0.8);
  const soil = new THREE.MeshStandardMaterial({
    color: soilColor(bed), roughness: soilRoughness(bed), metalness: 0.05,
  });
  const top = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.28, 1.5), soil);
  top.position.y = 0.14;
  top.receiveShadow = true;
  top.castShadow = true;
  group.add(top);
  for (const [w, d, x, z] of [[3.2, 0.14, 0, 0.82], [3.2, 0.14, 0, -0.82], [0.14, 1.78, 1.6, 0], [0.14, 1.78, -1.6, 0]]) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(w, 0.34, d), frame);
    plank.position.set(x, 0.17, z);
    plank.castShadow = true;
    plank.receiveShadow = true;
    group.add(plank);
  }
  if (!isWet(bed)) {
    const crack = mat(0x5a4028, 1.0);
    for (let i = 0; i < 3; i++) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.7 + i * 0.2, 0.01, 0.05), crack);
      c.position.set(-0.7 + i * 0.6, 0.29, -0.3 + i * 0.28);
      c.rotation.y = 0.4 * i;
      group.add(c);
    }
  }
  if (bed.planted) {
    for (let i = 0; i < 5; i++) {
      const plant = buildPlant(bed.crop, bed.stage);
      plant.position.set(-1.1 + i * 0.55, 0.28, (i % 2 === 0 ? 0.32 : -0.32));
      group.add(plant);
    }
    if (bed.stage >= 4) group.add(readyRing());
  }
  group.userData.bedIndex = index;
  return group;
}
