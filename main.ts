// Driftchart — The Long Survey: make.fun entrypoint (Node 22, stdlib only).
// Copies game/ and screenshots/ into MAKEFUN_OUTPUT_DIR (default /output)
// and writes /output/dossier.json with the kit's buildDossier, so the judge
// receives exactly the game, its screenshots and its source outline.
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = process.env.MAKEFUN_OUTPUT_DIR
  ? resolve(process.env.MAKEFUN_OUTPUT_DIR)
  : "/output";

const GAME_DIR = join(ROOT, "game");
const SHOTS_DIR = join(ROOT, "screenshots");

if (!existsSync(join(GAME_DIR, "index.html")) || !statSync(join(GAME_DIR, "index.html")).isFile()) {
  throw new Error("main.ts: game/index.html is missing — there is no game to hand in");
}
const shots = readdirSync(SHOTS_DIR).filter((name) => /\.(png|jpe?g)$/i.test(name));
if (shots.length < 3 || shots.length > 4) {
  throw new Error(`main.ts: expected 3-4 screenshots, found ${shots.length} in screenshots/`);
}

mkdirSync(OUT, { recursive: true });
cpSync(GAME_DIR, join(OUT, "game"), { recursive: true });
cpSync(SHOTS_DIR, join(OUT, "screenshots"), { recursive: true });

// Dossier caps from the bounty gate: the text budget is 163840 bytes; at
// most 4 screenshots, each at most 262144 bytes; the game tree holds at
// most 993 files / 50331648 bytes, with no path over 1000 bytes.
// buildDossier throws on any breach, so an over-limit hand-in fails here,
// loudly, instead of reaching the judge half-built.
const dossier = buildDossier(OUT, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(OUT, "dossier.json"), dossier);
console.log(`Driftchart — The Long Survey: dossier written (${dossier.byteLength} bytes) to ${join(OUT, "dossier.json")}`);
