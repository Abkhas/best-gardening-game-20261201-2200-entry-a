// EMBERGARDEN — main.js. Boot the garden, run the loop, end the day.
// In shot mode (?shot=cover|water|harvest|proof) the clock freezes at a
// fixed golden-hour moment so every screenshot is deterministic.
import { freshSave } from './save.js';
import { buildScene, setCamera } from './render.js';
import { buildCalendar, buildSeedPanel, syncHUD } from './hud.js';
import { bindInput } from './input.js';
import { stageShot, shotFromURL } from './shots.js';
import { buildBed } from './plants.js';

const save = freshSave();
const renderer = buildScene(save);
document.getElementById('game-root').appendChild(renderer.renderer.domElement);

const state = { save, renderer, mode: 'play', sprayBurst: 0 };

// Rebuild the bed meshes after planting, harvesting or a new day, so the
// 3D garden always matches the save state exactly.
state.rebuildBeds = () => {
  for (let i = 0; i < renderer.bedGroups.length; i++) {
    const old = renderer.bedGroups[i];
    const bed = buildBed(save.beds[i], i);
    bed.position.copy(old.position);
    renderer.scene.remove(old);
    renderer.scene.add(bed);
    renderer.bedGroups[i] = bed;
  }
};

buildCalendar();
buildSeedPanel();
bindInput(state, renderer);

const shot = shotFromURL();
if (shot) {
  stageShot(shot, state);
} else {
  setCamera(renderer.camera, 'play');
  syncHUD(save, 'play');
}

// Golden-hour drift: pollen floats, the spray shimmers, the sunflowers
// sway — frozen at t = 2.4 in shot mode so the render never varies.
const FIXED_T = 2.4;
const clock = { start: performance.now() };
function animate() {
  requestAnimationFrame(animate);
  const t = shot ? FIXED_T : (performance.now() - clock.start) / 1000;
  renderer.pollen.position.y = Math.sin(t * 0.4) * 0.15;
  renderer.pollen.rotation.y = t * 0.01;
  const sway = Math.sin(t * 1.1) * 0.02;
  renderer.bedGroups.forEach((bed, i) => {
    if (save.beds[i].planted && save.beds[i].stage >= 4) bed.rotation.z = sway * 0.4;
  });
  if (state.sprayBurst > 0) state.sprayBurst = Math.max(0, state.sprayBurst - 0.02);
  renderer.spray.visible = shot ? true : state.sprayBurst > 0 || state.mode === 'play';
  renderer.renderer.render(renderer.scene, renderer.camera);
  // The capture script waits for this: the first real frame is on screen.
  if (!window.__shotReady) window.__shotReady = true;
}
animate();

// Announce the state for screen readers and for the run-gate's smoke test.
document.getElementById('status').textContent =
  `Embergarden: Spring Day ${save.day} of 28, ${save.coins} coins, Garden Level ${save.level}.`;
window.__ember = state;
