// Neon Harbor Night Market — hand-in program (Node 22, standard library only).
// Copies the static game/ and the screenshots/ beside this file into the
// output directory (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere)
// and writes dossier.json with the vendored make.fun library, so the judge
// sees the eight rainy stalls exactly as they were painted.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const entryDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const from = join(entryDir, name);
  if (!existsSync(from)) return;
  cpSync(from, join(outputDir, name), { recursive: true });
}

try {
  mkdirSync(outputDir, { recursive: true });
  copyTree('game');
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  copyTree('screenshots');
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: dossier refused (${err.limit ?? 'rule'}): ${err.message}`);
  } else {
    console.error(`main.ts: hand-in failed: ${err instanceof Error ? err.message : String(err)}`);
  }
  process.exitCode = 1;
}
