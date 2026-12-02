// EMBERGARDEN — shots.js. The four staged screenshots, all from the same
// Day 14 save state, the same seed: cover (gardener mid-water, spray and
// rainbow over the ready sunflowers), water (close on a dry carrot bed),
// harvest (sunflowers picked, basket full, +86 coins), proof (the Day 14
// summary with the big numbers). Each stages the real scene, never a mock.
import { setCamera } from './render.js';
import { syncHUD, floatText, fillSummary } from './hud.js';

const $ = (id) => document.getElementById(id);

// Stage one named shot and return its HUD mode. `state` carries the save,
// the renderer handles and the live scene.
export function stageShot(name, state) {
  const { save, renderer } = state;
  for (const id of ['screen-summary']) $(id).classList.add('hidden');
  document.getElementById('float-layer').innerHTML = '';
  state.mode = 'play';
  // The gardener always waters: the cover's action. Per shot, the camera
  // and the overlays change — the garden itself never does.
  renderer.spray.visible = true;
  renderer.gardener.visible = true;
  if (name === 'water') {
    // Close on the dry carrot bed (bed 8): pale cracked soil, the can
    // pouring, moisture meter climbing.
    setCamera(renderer.camera, 'water');
    save.selectedBed = 10;
    save.selectedTool = 'can';
    syncHUD(save, 'water');
    floatText('💧 Watering… moisture rising', 'water');
  } else if (name === 'harvest') {
    // Harvest moment at the sunflower beds: basket full, coins floating.
    setCamera(renderer.camera, 'harvest');
    save.selectedBed = 0;
    syncHUD(save, 'harvest');
    floatText('+86 coins — 🌻 Sunflower harvested!', 'coins');
  } else if (name === 'proof') {
    // The Day 14 summary over the garden: big numbers, festival next.
    setCamera(renderer.camera, 'proof');
    fillSummary(save);
    $('screen-summary').classList.remove('hidden');
    state.mode = 'summary';
    syncHUD(save, 'summary');
  } else {
    // Cover (and any unknown name): wide 3/4 view down the beds.
    setCamera(renderer.camera, 'cover');
    save.selectedBed = 10;
    syncHUD(save, 'cover');
    floatText('🌻 Sunflowers READY!', 'coins');
  }
  return state.mode;
}

// The ?shot= query: cover | water | harvest | proof, fixed seed 14.
export function shotFromURL() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  return shot && ['cover', 'water', 'harvest', 'proof'].includes(shot) ? shot : null;
}
