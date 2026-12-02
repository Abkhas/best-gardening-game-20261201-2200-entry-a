// EMBERGARDEN — "Make the best gardening game" (best-gardening-game-20261201-2200).
//
// This file is only the hand-in: it copies this directory's game/ and
// screenshots/ beside this file to /output and writes /output/dossier.json,
// the summary the judge reads, with the vendored make.fun library
// (vendor/makefun-game.ts). The game itself lives in game/ — a Three.js
// golden-hour garden on a hillside above a valley town, where a gardener
// tends twelve beds through a 28-day spring, watering soil that remembers
// yesterday's rain, toward a Day 16 festival that doubles strawberry
// prices — while this file hands that game and its four screenshots in,
// nothing more. Outside the grader's container, MAKEFUN_OUTPUT_DIR stands
// in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

// The two trees this entrypoint hands in, named once so the copy below
// cannot drift from the dossier's own names for them.
const GAME_FOLDER = 'game';
const SHOTS_FOLDER = 'screenshots';

// The scorer's own caps, as the kit's gate states them: the dossier text
// is capped at 160 KiB, four screenshots at most, each at most 256 KiB,
// game/ at most 993 files and 48 MiB.
const DOSSIER_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, GAME_FOLDER), join(out, GAME_FOLDER), { recursive: true });
mkdirSync(join(out, SHOTS_FOLDER), { recursive: true });
if (existsSync(join(here, SHOTS_FOLDER))) {
  cpSync(join(here, SHOTS_FOLDER), join(out, SHOTS_FOLDER), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, DOSSIER_CAPS));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; its own words name the cap
  // or rule the entry breaks, and the grader keeps a run's output, so a
  // local run (above) is where this is read before submitting.
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
