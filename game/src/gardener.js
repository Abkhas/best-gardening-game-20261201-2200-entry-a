// EMBERGARDEN — gardener.js. The gardener, in 3D, with the watering can
// in hand: straw hat, teal apron, boots in the soil. The can pours a real
// arc of droplets, and where the spray catches the low sun a faint rainbow
// hangs in it — the cover's moment.
// Local material helper (plants.js keeps its own private one).
function material(color, rough = 0.7, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.0, ...extra });
}
function part(geo, color, rough, x, y, z) {
  const m = new THREE.Mesh(geo, material(color, rough));
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
}

// The gardener, standing, facing +z (toward the beds), can in the right hand.
export function buildGardener() {
  const g = new THREE.Group();
  // Boots and legs.
  g.add(part(new THREE.CylinderGeometry(0.09, 0.11, 0.5, 8), 0x4a3220, 0.9, -0.13, 0.25, 0));
  g.add(part(new THREE.CylinderGeometry(0.09, 0.11, 0.5, 8), 0x4a3220, 0.9, 0.13, 0.25, 0));
  // Apron body (teal) over a cream shirt.
  g.add(part(new THREE.CylinderGeometry(0.26, 0.34, 0.75, 10), 0x2e7d7a, 0.8, 0, 0.85, 0));
  g.add(part(new THREE.SphereGeometry(0.27, 10, 8), 0xf3e3c2, 0.8, 0, 1.15, 0));
  // Head, straw hat, brim.
  g.add(part(new THREE.SphereGeometry(0.2, 12, 10), 0xe8b88a, 0.7, 0, 1.5, 0));
  g.add(part(new THREE.CylinderGeometry(0.34, 0.38, 0.03, 12), 0xd9a441, 0.9, 0, 1.62, 0));
  g.add(part(new THREE.ConeGeometry(0.2, 0.18, 12), 0xd9a441, 0.9, 0, 1.7, 0));
  // Left arm resting, right arm reaching forward with the can.
  const armL = part(new THREE.CylinderGeometry(0.07, 0.07, 0.55, 8), 0xf3e3c2, 0.8, -0.32, 1.0, 0.08);
  armL.rotation.z = 0.5;
  g.add(armL);
  const armR = part(new THREE.CylinderGeometry(0.07, 0.07, 0.55, 8), 0xf3e3c2, 0.8, 0.34, 1.05, 0.22);
  armR.rotation.x = -1.0;
  armR.rotation.z = -0.25;
  g.add(armR);
  g.add(buildWateringCan(0.42, 1.0, 0.55));
  return g;
}

// The watering can, tilted forward as if pouring. Its spout tip is at
// about (0.42, 1.15, 0.95) in gardener space — the spray starts there.
export function buildWateringCan(x, y, z) {
  const can = new THREE.Group();
  const metal = material(0x7d9b8a, 0.35, { metalness: 0.55 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.3, 12), metal);
  body.castShadow = true;
  can.add(body);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.55, 8), metal);
  spout.position.set(0.05, 0.12, 0.3);
  spout.rotation.x = 1.1;
  spout.castShadow = true;
  can.add(spout);
  const rose = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.06, 10), metal);
  rose.position.set(0.05, 0.3, 0.52);
  rose.rotation.x = 1.1;
  can.add(rose);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 8, 16, Math.PI), metal);
  handle.position.set(-0.1, 0.16, 0);
  handle.rotation.z = Math.PI / 2;
  can.add(handle);
  can.position.set(x, y, z);
  can.rotation.x = 0.5;
  return can;
}

// The water arc: droplets along a parabola from the spout tip to the bed,
// plus a mist of tiny points and a faint rainbow where the sun hits it.
export function buildSpray() {
  const spray = new THREE.Group();
  const dropMat = new THREE.MeshStandardMaterial({
    color: 0x7ec8f0, roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.85,
  });
  const start = new THREE.Vector3(0.47, 1.28, 1.05);
  const end = new THREE.Vector3(0.47, 0.35, 2.6);
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const p = new THREE.Vector3().lerpVectors(start, end, t);
    p.y += Math.sin(t * Math.PI) * 0.55;
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.035 + 0.02 * Math.sin(t * Math.PI), 6, 5), dropMat);
    d.position.copy(p);
    spray.add(d);
  }
  // Faint rainbow in the spray, low over the bed.
  const rainbowColors = [0xff5a4a, 0xffc21c, 0x7ed957, 0x5aa8ff];
  rainbowColors.forEach((c, i) => {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(0.55 + i * 0.09, 0.018, 6, 24, Math.PI),
      new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.45 }),
    );
    arc.position.set(0.47, 0.35, 2.45);
    arc.rotation.y = Math.PI / 2;
    spray.add(arc);
  });
  spray.userData.spoutTip = start;
  spray.userData.impact = end;
  return spray;
}

// A woven harvest basket, full of sunflowers, for the harvest shot.
export function buildBasket() {
  const b = new THREE.Group();
  const weave = material(0xa97a3f, 0.9);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.3, 12), weave);
  base.position.y = 0.15;
  base.castShadow = true;
  b.add(base);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 8, 16), weave);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.3;
  b.add(rim);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 10),
      material(0xffc21c, 0.5, { emissive: 0x664400, emissiveIntensity: 0.35 }));
    head.position.set(Math.cos(a) * 0.2, 0.36, Math.sin(a) * 0.2);
    head.rotation.x = 0.4;
    head.castShadow = true;
    b.add(head);
  }
  return b;
}
