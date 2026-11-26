// HomeLedger's hand-in program: copies app/ and screenshots/ from
// this repository into the output directory and writes the dossier
// there with buildDossier from vendor/makefun-frontend.ts. It runs
// twice in the grader and both runs must write the same bytes, so
// everything here is plain file copying in a fixed order — no dates,
// no random values, no network.

import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const ROOT = new URL("./", import.meta.url).pathname;

rmSync(OUT_DIR, { recursive: true, force: true });
mkdirSync(OUT_DIR, { recursive: true });

cpSync(join(ROOT, "app"), join(OUT_DIR, "app"), { recursive: true });
cpSync(join(ROOT, "screenshots"), join(OUT_DIR, "screenshots"), { recursive: true });

const dossier = buildDossier(OUT_DIR, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
  app_path_max_bytes: 1000,
});

writeFileSync(join(OUT_DIR, "dossier.json"), dossier);
console.log(`HomeLedger dossier written to ${OUT_DIR}/dossier.json (${dossier.length} bytes)`);
