// DealHound entrypoint (Node 22, standard library only).
//
// What it does: hand the static site in. It copies this repository's app/
// (the deal finder) and screenshots/ (its renders) into the grader's
// output directory and writes /output/dossier.json — the summary the
// judge reads — using the kit's vendored library, vendor/makefun-frontend.ts,
// which must stay exactly as the kit shipped it.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR standing in for
// /output, e.g.:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The site itself.
mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, "app"), join(outDir, "app"), { recursive: true });

// Its screenshots (3 or 4 renders of the site in a browser).
const shotsDir = join(outDir, "screenshots");
mkdirSync(shotsDir, { recursive: true });
if (existsSync(join(repoRoot, "screenshots"))) {
  cpSync(join(repoRoot, "screenshots"), shotsDir, { recursive: true });
}

// The dossier, byte for byte what the vendored library writes from the
// files above. Caps mirror the gate: at most 4 screenshots of 256 KiB,
// app/ at most 993 files and 16 MiB, dossier text at most 160 KiB.
writeFileSync(
  join(outDir, "dossier.json"),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
