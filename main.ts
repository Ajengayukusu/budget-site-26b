// HomeLedger's hand-in program: copies app/ and screenshots/ from
// this repository into the output directory and writes the dossier
// there with buildDossier from vendor/makefun-frontend.ts. It runs
// twice in the grader and both runs must write the same bytes, so
// everything here is plain file copying in a fixed order — no dates,
// no random values, no network.
//
// The output directory itself must never be removed: in the grader
// it is a mounted volume owned by root while this program runs as an
// unprivileged user, so removing the directory throws EPERM and the
// run exits 1. Instead the directory is created if needed and only
// its contents are cleared, which keeps repeated runs byte-identical
// (deterministic), as the grader requires.

import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const ROOT = new URL("./", import.meta.url).pathname;

mkdirSync(OUT_DIR, { recursive: true });
for (const entry of readdirSync(OUT_DIR)) {
  rmSync(join(OUT_DIR, entry), { recursive: true, force: true });
}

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
