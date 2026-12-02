// EMBERGARDEN — input.js. Click a bed to tend it, keys to work fast:
// every action answers at once — water, plant, harvest, end the day.
import { CROPS, CROP_ORDER, sellPrice, FESTIVAL_DAY, SEASON_DAYS } from './config.js';
import { waterBed, isWet } from './soil.js';
import { syncHUD, floatText, fillSummary } from './hud.js';

export function bindInput(state, renderer) {
  const { save } = state;
  const canvas = renderer.renderer.domElement;

  function selectBed(i) {
    save.selectedBed = i;
    syncHUD(save, state.mode);
  }
  window.__emberSelectSeed = (key) => {
    save.selectedSeed = key;
    save.selectedTool = 'seeds';
    syncHUD(save, state.mode);
  };
  window.__emberWater = () => doWater();
  window.__emberHarvest = () => doHarvest();
  window.__emberEndDay = () => endDay();

  function doWater() {
    const bed = save.beds[save.selectedBed];
    if (!bed.planted) { floatText('Till the bed first!', 'warn'); return; }
    const before = bed.moisture;
    waterBed(bed);
    if (before < 50 && bed.moisture >= 50) save.wateredToday = Math.min(12, save.wateredToday + 1);
    state.sprayBurst = 1;
    floatText(`💧 Watered — moisture ${Math.round(bed.moisture)}%`, 'water');
    syncHUD(save, state.mode);
  }
  function doPlant() {
    const bed = save.beds[save.selectedBed];
    const seed = save.selectedSeed;
    if (bed.planted) { floatText('Bed already planted', 'warn'); return; }
    if (save.seeds[seed] <= 0) { floatText(`No ${CROPS[seed].name} seeds left`, 'warn'); return; }
    save.seeds[seed] -= 1;
    bed.planted = true; bed.crop = seed; bed.stage = 1; bed.daysGrown = 0; bed.moisture = 40;
    state.rebuildBeds();
    floatText(`🌱 Planted ${CROPS[seed].name}`, 'plant');
    syncHUD(save, state.mode);
  }
  function doHarvest() {
    const bed = save.beds[save.selectedBed];
    if (!bed.planted || bed.stage < 4) { floatText('Nothing ready here yet', 'warn'); return; }
    const price = sellPrice(bed.crop, save.day);
    save.coins += price;
    save.basket[bed.crop] = (save.basket[bed.crop] || 0) + 1;
    save.harvestsTotal += 1;
    floatText(`+${price} coins — ${CROPS[bed.crop].name} harvested!`, 'coins');
    bed.planted = false; bed.stage = 0; bed.moisture = 30;
    state.rebuildBeds();
    syncHUD(save, state.mode);
  }
  function endDay() {
    // Overnight: wet beds grow a stage, dry beds stall, soil dries out.
    const endedDay = save.day;
    for (const bed of save.beds) {
      if (!bed.planted) continue;
      const wasWet = isWet(bed);
      bed.moisture = Math.max(0, bed.moisture - 35);
      if (wasWet && bed.stage < 4) { bed.stage += 1; bed.daysGrown += 1; }
    }
    save.day = Math.min(SEASON_DAYS, save.day + 1);
    save.wateredToday = save.beds.filter((b) => b.planted && isWet(b)).length;
    state.rebuildBeds();
    fillSummary(save, endedDay);
    document.getElementById('screen-summary').classList.remove('hidden');
    state.mode = 'summary';
    syncHUD(save, 'summary');
  }
  window.__emberCloseSummary = () => {
    document.getElementById('screen-summary').classList.add('hidden');
    state.mode = 'play';
    syncHUD(save, 'play');
  };

  // Click a bed in 3D: raycast the click against the bed groups.
  const ray = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  canvas.addEventListener('pointerdown', (ev) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    ray.setFromCamera(mouse, renderer.camera);
    const hits = ray.intersectObjects(renderer.bedGroups, true);
    if (hits.length > 0) {
      let obj = hits[0].object;
      while (obj && obj.userData.bedIndex === undefined) obj = obj.parent;
      if (obj) selectBed(obj.userData.bedIndex);
    }
  });

  window.addEventListener('keydown', (ev) => {
    if (ev.key >= '1' && ev.key <= '5') {
      window.__emberSelectSeed(CROP_ORDER[Number(ev.key) - 1]);
    } else if (ev.key === 'w' || ev.key === 'W') doWater();
    else if (ev.key === 'h' || ev.key === 'H') doHarvest();
    else if (ev.key === 'p' || ev.key === 'P') doPlant();
    else if (ev.key === 'e' || ev.key === 'E') {
      if (state.mode === 'summary') window.__emberCloseSummary();
      else endDay();
    } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
      selectBed((save.selectedBed + (ev.key === 'ArrowRight' ? 1 : 11)) % 12);
    }
  });

  document.getElementById('btn-water').addEventListener('click', doWater);
  document.getElementById('btn-plant').addEventListener('click', doPlant);
  document.getElementById('btn-harvest').addEventListener('click', doHarvest);
  document.getElementById('btn-endday').addEventListener('click', endDay);
  document.getElementById('btn-close-summary').addEventListener('click', window.__emberCloseSummary);
}
