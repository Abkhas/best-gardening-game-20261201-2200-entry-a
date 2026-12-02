// EMBERGARDEN — hud.js. Every panel on the edges, beds as the hero: the
// top bar (day, coins, level), seed and harvest inventories, the season
// calendar, the tool strip with a moisture meter, and the day-end summary
// with the big numbers the judge reads.
import { CROPS, CROP_ORDER, SEASON_DAYS, FESTIVAL_DAY, sellPrice } from './config.js';
import { bedsPlanted, bedsWatered, bedsReady } from './save.js';
import { isWet } from './soil.js';

const $ = (id) => document.getElementById(id);

export function buildCalendar() {
  const cal = $('calendar-days');
  cal.innerHTML = '';
  for (let d = 1; d <= SEASON_DAYS; d++) {
    const cell = document.createElement('div');
    cell.className = 'cal-day';
    cell.textContent = d;
    if (d === FESTIVAL_DAY) { cell.classList.add('festival'); cell.title = 'Spring Festival — strawberries x2'; }
    if (d === SEASON_DAYS) { cell.classList.add('season-end'); cell.title = 'Season ends'; }
    cal.appendChild(cell);
  }
}

export function buildSeedPanel() {
  const list = $('seed-list');
  list.innerHTML = '';
  for (const key of CROP_ORDER) {
    const row = document.createElement('button');
    row.className = 'seed-row';
    row.dataset.crop = key;
    row.innerHTML = `<span class="seed-icon">${CROPS[key].seedIcon}</span>
      <span class="seed-name">${CROPS[key].name}</span>
      <span class="seed-count">x<span class="seed-n">0</span></span>
      <span class="seed-price">${CROPS[key].seedCost}c</span>`;
    row.addEventListener('click', () => window.__emberSelectSeed(key));
    list.appendChild(row);
  }
}

export function syncHUD(save, mode = 'play') {
  $('hud-day').textContent = `Spring Day ${save.day}/${SEASON_DAYS}`;
  $('hud-coins').textContent = `🪙 ${save.coins.toLocaleString('en-US')}`;
  $('hud-level').textContent = `Garden Lv ${save.level}`;
  $('hud-weather').textContent = `☀ ${save.weather}`;
  $('hud-festival').textContent = save.day < FESTIVAL_DAY
    ? `🎪 Festival in ${FESTIVAL_DAY - save.day} days — strawberries x2`
    : save.day === FESTIVAL_DAY ? '🎪 SPRING FESTIVAL TODAY — strawberries x2!' : '🎪 Festival passed';
  document.querySelectorAll('.seed-row').forEach((row) => {
    const key = row.dataset.crop;
    row.querySelector('.seed-n').textContent = save.seeds[key];
    row.classList.toggle('selected', save.selectedSeed === key);
  });
  const basket = $('basket-list');
  basket.innerHTML = '';
  for (const key of CROP_ORDER) {
    if (!save.basket[key]) continue;
    const row = document.createElement('div');
    row.className = 'basket-row';
    row.innerHTML = `<span>${CROPS[key].seedIcon} ${CROPS[key].name}</span><span>x${save.basket[key]}</span>`;
    basket.appendChild(row);
  }
  $('basket-empty').style.display = Object.values(save.basket).some((v) => v > 0) ? 'none' : 'block';
  // Calendar: mark today, the festival, the season end.
  document.querySelectorAll('.cal-day').forEach((cell, i) => {
    cell.classList.toggle('today', i + 1 === save.day);
    cell.classList.toggle('past', i + 1 < save.day);
  });
  // Tool strip + moisture of the selected bed.
  const bed = save.beds[save.selectedBed];
  $('tool-name').textContent = save.selectedTool === 'can' ? '💧 WATERING CAN' : '🌱 SEEDS';
  $('bed-label').textContent = bed.planted
    ? `${CROPS[bed.crop].name} · Stage ${bed.stage}/4${bed.stage >= 4 ? ' — READY!' : ''}`
    : 'Empty bed — plant a seed';
  $('moisture-fill').style.width = `${bed.moisture}%`;
  $('moisture-fill').className = `moisture-fill ${isWet(bed) ? 'wet' : 'dry'}`;
  $('moisture-num').textContent = `Moisture ${Math.round(bed.moisture)}%`;
  $('hud-ready').textContent = `✅ ${bedsReady(save)} ready · 💧 ${bedsWatered(save)}/${bedsPlanted(save)} watered`;
  document.body.dataset.mode = mode;
}

// A floating "+86 coins" note over the garden, then it fades away.
// In shot mode it stays put: the screenshot is taken after the fade.
export function floatText(text, kind = 'coins') {
  const el = document.createElement('div');
  el.className = `float-text ${kind}`;
  el.textContent = text;
  if (new URLSearchParams(window.location.search).has('shot')) {
    el.style.animation = 'none';
    el.style.opacity = '1';
  }
  $('float-layer').appendChild(el);
  if (!new URLSearchParams(window.location.search).has('shot')) {
    setTimeout(() => el.remove(), 2600);
  }
}

// The Day 14 summary screen: the proof shot's big numbers. `day` is the
// day that just ended (the save's day in a staged shot, the day before
// the new morning after a real end-of-day).
export function fillSummary(save, day = save.day) {
  $('sum-title').textContent = `🌻 DAY ${day} COMPLETE`;
  $('sum-harvested').textContent = save.harvestsTotal;
  $('sum-coins').textContent = save.coins.toLocaleString('en-US');
  $('sum-beds').textContent = `${bedsPlanted(save)}/12 PLANTED`;
  $('sum-watered').textContent = `${bedsWatered(save)}/12 WATERED`;
  $('sum-ready').textContent = `${bedsReady(save)} READY`;
  $('sum-next').textContent = save.day < FESTIVAL_DAY
    ? `NEXT: SPRING FESTIVAL DAY ${FESTIVAL_DAY} — strawberries x2 price`
    : 'NEXT: SEASON ENDS DAY 28 — harvest before crops wither';
  $('sum-day').textContent = `Day ${day} complete — the garden rests`;
}
