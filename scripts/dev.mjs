/* `npm run dev`: the folio watcher, then the dev server.
   ══════════════════════════════════════════════════════════════════════

   The home page's paintings are not the files in public/miniatures — they
   are keyed plates drawn from them into public/miniatures/folio (see
   build-folio-assets.mjs). Before this, replacing a drawing changed nothing
   on screen until someone remembered to run `npm run folio`, and a stale
   plate looks exactly like a working one.

   So the watcher runs beside the server for as long as the server runs:
   drop a new drawing in, and the plate it feeds is re-keyed and on the page
   within the second. It brings everything up to date once at startup too,
   which covers a drawing swapped while the server was down.

   Both children inherit this terminal — Next keeps its keyboard shortcuts —
   and whichever one stops first takes the other with it. */

import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const node = (args) => spawn(process.execPath, args, { cwd: ROOT, stdio: "inherit" });

const folio = node(["scripts/build-folio-assets.mjs", "--watch"]);
const next = node(["node_modules/next/dist/bin/next", "dev", ...process.argv.slice(2)]);

let over = false;
const stop = (code) => {
  if (over) return;
  over = true;
  for (const child of [folio, next]) if (child.exitCode === null) child.kill();
  process.exitCode = code ?? 0;
};

next.on("exit", (code) => stop(code));
folio.on("exit", (code) => stop(code ? code : undefined));
// Ctrl-C reaches both children on its own; this only stops us racing them
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => stop(0));
