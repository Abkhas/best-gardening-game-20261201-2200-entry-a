// EMBERGARDEN — config.js. The numbers that make the garden a game:
// what each crop costs, how long it takes, what it sells for, and the
// season clock the whole save state hangs on.
export const SEASON_DAYS = 28;
export const FESTIVAL_DAY = 16;
export const START_DAY = 14;
export const START_COINS = 1248;
export const START_LEVEL = 5;
export const FIXED_SEED = 14;

// One crop, one schedule: fast carrots pay safe coins, strawberries only
// pay if you water them twice before the Day 16 festival doubles them,
// tomatoes are the slow money that ripens on festival day itself.
export const CROPS = {
  tomato:    { name: 'Tomato',    seedCost: 12, sellPrice: 34, growDays: 4, color: 0xd23c22, leaf: 0x2e7d32, flower: 0xffd23e, seedIcon: '🍅' },
  carrot:    { name: 'Carrot',    seedCost: 6,  sellPrice: 16, growDays: 2, color: 0xe8722a, leaf: 0x3f9e4d, flower: 0xffffff, seedIcon: '🥕' },
  sunflower: { name: 'Sunflower', seedCost: 10, sellPrice: 28, growDays: 3, color: 0xffc21c, leaf: 0x2f8f3a, flower: 0xffc21c, seedIcon: '🌻' },
  strawberry:{ name: 'Strawberry',seedCost: 15, sellPrice: 42, growDays: 3, color: 0xe8324a, leaf: 0x2a9d4a, flower: 0xffffff, seedIcon: '🍓' },
  pumpkin:   { name: 'Pumpkin',   seedCost: 18, sellPrice: 55, growDays: 5, color: 0xe07b1f, leaf: 0x2e8b3a, flower: 0xffb020, seedIcon: '🎃' },
};
export const CROP_ORDER = ['tomato', 'carrot', 'sunflower', 'strawberry', 'pumpkin'];

// Festival doubles strawberry prices — the bet Day 14 is built around.
export function sellPrice(crop, day) {
  const base = CROPS[crop].sellPrice;
  return day === FESTIVAL_DAY && crop === 'strawberry' ? base * 2 : base;
}

// The golden-hour palette: ember sky, deep green beds, terracotta paths.
export const PALETTE = {
  sky: 0xffb877, haze: 0xf7a55c, sun: 0xffc06a, sunCore: 0xffe9a8,
  grass: 0x5da244, grassDark: 0x4a8a38, path: 0xc07a4a, wall: 0x9c8a76,
  cottage: 0xf3e3c2, roof: 0xb4502e, wood: 0x6b4423, soilWet: 0x33200f, soilDry: 0x8a6a48,
};

// Deterministic decoration: the same seed, the same pollen and pebbles.
export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
