import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repositoryRoot = dirname(fileURLToPath(import.meta.url));
const outputRoot = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// The grader starts from a fresh output directory; clearing only the three
// paths this program owns also makes repeated local runs byte-for-byte stable.

mkdirSync(outputRoot, { recursive: true });
for (const name of ["game", "screenshots", "dossier.json"]) {
  rmSync(join(outputRoot, name), { recursive: true, force: true });
}

cpSync(join(repositoryRoot, "game"), join(outputRoot, "game"), { recursive: true });
cpSync(join(repositoryRoot, "screenshots"), join(outputRoot, "screenshots"), { recursive: true });

const dossier = buildDossier(outputRoot, {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputRoot, "dossier.json"), dossier);
