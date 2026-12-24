// LENTERA hand-in program (Node 22.18+, standard library only).
// The game itself is static: open game/index.html in desktop Chrome to play it.
// This file only packs the entry: it copies game/ and screenshots/ to the output
// folder and writes dossier.json there with make.fun's vendored library.
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const ENTRY_ROOT = import.meta.dirname;
const OUTPUT = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const HANDED_IN = ['game', 'screenshots'];

const KIB = 1024;
const MIB = 1024 * KIB;

// The bounty's published limits. text_max_bytes also shapes the dossier text.
const LIMITS = {
  text_max_bytes: 160 * KIB,
  screenshots: { max: 4, max_bytes: 256 * KIB },
  game_max_files: 993,
  game_max_bytes: 48 * MIB,
  game_path_max_bytes: 1000,
};

function copyEntry(): void {
  mkdirSync(OUTPUT, { recursive: true });
  for (const folder of HANDED_IN) {
    cpSync(join(ENTRY_ROOT, folder), join(OUTPUT, folder), { recursive: true });
  }
}

function writeDossier(): string {
  const target = join(OUTPUT, 'dossier.json');
  writeFileSync(target, buildDossier(OUTPUT, LIMITS));
  return target;
}

try {
  copyEntry();
  const dossier = writeDossier();
  console.log(`LENTERA packed: ${dossier} (${statSync(dossier).size} bytes)`);
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(`LENTERA was not packed: ${error.message}`);
  process.exitCode = 1;
}
