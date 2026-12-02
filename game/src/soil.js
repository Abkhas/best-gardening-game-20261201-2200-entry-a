// EMBERGARDEN — soil.js. Moisture is the game's memory: it carries between
// days, so watering today is still working tomorrow, and a dry bed stalls
// the crop growing in it. Wet soil is dark and glossy; dry soil is pale.
export const MOISTURE_WET = 50;
export const MOISTURE_DRAIN_PER_NIGHT = 35;
export const WATER_GAIN = 45;

export function isWet(bed) { return bed.moisture >= MOISTURE_WET; }

// Pour the can on a bed: moisture jumps, capped at full.
export function waterBed(bed) {
  bed.moisture = Math.min(100, bed.moisture + WATER_GAIN);
  return bed.moisture;
}

// Overnight the soil dries out. A bed that drops below wet stalls: its
// crop does not grow a stage that night.
export function drainOvernight(bed) {
  const wasWet = isWet(bed);
  bed.moisture = Math.max(0, bed.moisture - MOISTURE_DRAIN_PER_NIGHT);
  return wasWet;
}

// The soil colour a bed shows: dark and rich when wet, pale when dry.
export function soilColor(bed) {
  return isWet(bed) ? 0x33200f : 0x8a6a48;
}
export function soilRoughness(bed) {
  return isWet(bed) ? 0.35 : 1.0;
}
