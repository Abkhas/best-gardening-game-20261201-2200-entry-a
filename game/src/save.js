// EMBERGARDEN — save.js. The one shared save state every screenshot and
// every play session starts from: Spring Day 14 of 28, two days before the
// festival. These numbers never drift between shots — same day, same coins,
// same beds, same baskets — or the garden would read as fake.
import { START_DAY, START_COINS, START_LEVEL } from './config.js';

// 12 beds, 3 rows x 4. Stage is 1 sprout, 2 bush, 3 flowering, 4 ready.
// Moisture is 0-100; 10 of 12 beds were watered today, so two beds sit dry
// and pale against the dark wet soil of the rest.
export const BED_LAYOUT = [
  { crop: 'sunflower',  stage: 4, moisture: 90 },
  { crop: 'tomato',     stage: 3, moisture: 85 },
  { crop: 'carrot',     stage: 2, moisture: 80 },
  { crop: 'strawberry', stage: 1, moisture: 75 },
  { crop: 'tomato',     stage: 3, moisture: 88 },
  { crop: 'sunflower',  stage: 4, moisture: 92 },
  { crop: 'carrot',     stage: 2, moisture: 78 },
  { crop: 'pumpkin',    stage: 2, moisture: 82 },
  { crop: 'tomato',     stage: 3, moisture: 86 },
  { crop: 'strawberry', stage: 1, moisture: 70 },
  { crop: 'carrot',     stage: 2, moisture: 15 },
  { crop: 'pumpkin',    stage: 2, moisture: 12 },
];

export function freshSave() {
  return {
    day: START_DAY,
    coins: START_COINS,
    level: START_LEVEL,
    weather: 'Sunny',
    harvestsTotal: 47,
    wateredToday: 10,
    seeds: { tomato: 6, carrot: 9, sunflower: 4, strawberry: 3, pumpkin: 2 },
    basket: { sunflower: 12, carrot: 8, tomato: 5 },
    beds: BED_LAYOUT.map((b) => ({ ...b, planted: true, daysGrown: b.stage - 1 })),
    selectedSeed: 'sunflower',
    selectedTool: 'can',
    selectedBed: 0,
  };
}

export function bedsPlanted(save) { return save.beds.filter((b) => b.planted).length; }
export function bedsWatered(save) { return save.beds.filter((b) => b.planted && b.moisture >= 50).length; }
export function bedsReady(save) { return save.beds.filter((b) => b.planted && b.stage >= 4).length; }
