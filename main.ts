// SECOND LIGHT — hand-in program (Node 22, standard library only).
//
// The game itself is the static site under game/ (index.html + css/ + js/,
// no libraries, no network). This program copies game/ and screenshots/
// into the output directory — /output in the grader, or MAKEFUN_OUTPUT_DIR
// locally — and writes dossier.json there with the vendored make.fun
// library, refusing loudly if anything breaks the scorer's caps.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//   node serve.ts        # then open http://localhost:8080

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps mirror the scorer's gate: dossier text budget, at most 4 screenshots
// of 256 KiB, and sane bounds on the game tree.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outDir, { recursive: true });
cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`SECOND LIGHT handed in: game/ + screenshots/ + dossier.json (${dossier.length} bytes) -> ${outDir}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('Dossier refused:', err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
