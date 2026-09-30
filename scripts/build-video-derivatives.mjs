/* Derives web-sized copies of the house films.

   The masters in public/our-story are 1080x1920 at ~14.5 Mbit/s — 46MB, 48MB
   and 43MB for twenty-five seconds each. The garden wall plays all three at
   once (components/GardenWall.jsx) and it is the second section on the home
   page, so in practice every visitor fetched 137MB before they had finished
   reading the masthead, and three 1080x1920 decodes ran side by side behind
   everything else on the page. The films are shown inside a painted arch
   little more than 400px wide.

   This writes two derivatives per master and never touches the masters, so
   they stay the archive they are.

     web/<stem>-720.mp4   the desktop wall, and the House's arch
     web/<stem>-540.mp4   the phone wall, where each arch is ~300px wide

   Both are silent. The films are muted everywhere they are played — the
   sound of this site is the music in the header — so the AAC track was
   bytes nobody could ever hear.

   CRF 26 at 720 wide measures SSIM 0.98 against the master downscaled to the
   same size: at the size an arch gives them, there is nothing to see. What
   there is to see is the file: 43MB becomes 3.4MB.

   Re-runs skip a derivative that is newer than its master, so it is cheap to
   call again after dropping a new film in. --force rebuilds everything.

   ffmpeg is the only requirement, and a machine without it is not an error:
   the derivatives are committed, so a build host never needs to make them.
   Only a master with no derivative at all stops the run. */

import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));

const FORCE = process.argv.includes("--force");

/* One rendition per screen a film is drawn at. `crf` rises with the drop
   in size because a smaller picture hides the same quantiser better. */
const ARCH_SIZES = [
  { width: 720, crf: 26 },
  { width: 540, crf: 28 },
];

/* The masthead film is not in an arch — it is the whole screen, scaled up
   to cover it — so there is no size to "fit" it to and nothing to be
   gained by dropping below the master's own. One rendition, at that size,
   at a quantiser low enough to be near enough to the master to make no
   odds: CRF 20 measures SSIM 0.989 against it, and saves 1.8MB.

   It had two, a wide one and a phone one, chosen by a media query. The
   phone one was the wrong trade: this film is the first thing on the
   site, and it was the smaller screens that got the softer copy of it. */
const MASTHEAD_SIZES = [{ width: 1168, crf: 20 }];

/* Where the masters live, and how big each folder's copies should be.
   `only` limits a folder to one master, so dropping another film into
   public/Intro does not quietly start encoding it for the masthead. */
const SOURCES = [
  { dir: path.join(here, "..", "public", "our-story"), sizes: ARCH_SIZES },
  {
    dir: path.join(here, "..", "public", "Intro"),
    sizes: MASTHEAD_SIZES,
    only: ["hero-bg-v.mp4"],
    /* One rendition, so it is named for the film rather than for a width
       it is the only one of. */
    flat: true,
  },
];

const webDir = (dir) => path.join(dir, "web");
const dest = (dir, stem, width, flat) =>
  path.join(webDir(dir), flat ? `${stem}.mp4` : `${stem}-${width}.mp4`);

async function hasFfmpeg() {
  try {
    await run("ffmpeg", ["-version"]);
    return true;
  } catch {
    return false;
  }
}

/* Newer than its master counts as built. mtime rather than existence so that
   re-cutting a film is picked up without --force. */
function stale(master, out) {
  if (FORCE || !fs.existsSync(out)) return true;
  return fs.statSync(out).mtimeMs < fs.statSync(master).mtimeMs;
}

async function encode(master, out, { width, crf }) {
  await run("ffmpeg", [
    "-v", "error",
    "-y",
    "-i", master,
    "-an", // muted wherever it is played
    "-vf", `scale='min(${width},iw)':-2:flags=lanczos`,
    "-c:v", "libx264",
    "-profile:v", "high",
    "-preset", "slow",
    "-crf", String(crf),
    "-pix_fmt", "yuv420p",
    "-movflags", "+faststart", // the moov atom first, so it plays on arrival
    out,
  ]);
}

async function main() {
  const wanted = [];
  let expected = 0;

  for (const { dir, sizes, only, flat } of SOURCES) {
    if (!fs.existsSync(dir)) continue;

    const masters = fs
      .readdirSync(dir)
      .filter((name) => name.toLowerCase().endsWith(".mp4"))
      .filter((name) => !only || only.includes(name))
      .sort();

    if (!masters.length) continue;

    fs.mkdirSync(webDir(dir), { recursive: true });
    expected += masters.length * sizes.length;

    for (const name of masters) {
      const stem = name.replace(/\.[^.]+$/, "");
      for (const size of sizes) {
        const out = dest(dir, stem, size.width, flat);
        if (stale(path.join(dir, name), out)) {
          wanted.push({ dir, name, stem, out, size });
        }
      }
    }
  }

  if (!expected) return;

  if (!wanted.length) {
    console.log(`films: ${expected} derivatives up to date`);
    return;
  }

  if (!(await hasFfmpeg())) {
    /* A derivative that has never been made is a film the site cannot play;
       one that is merely out of date is last week's cut, which is a great
       deal better than a blank arch. */
    const missing = wanted.filter((job) => !fs.existsSync(job.out));
    if (missing.length) {
      console.error(
        `films: ffmpeg is not on PATH and ${missing.length} derivative(s) have never been built:\n` +
          missing.map((job) => `  ${path.relative(job.dir, job.out)}`).join("\n") +
          "\nInstall ffmpeg and run `npm run films`.",
      );
      process.exit(1);
    }
    console.warn(`films: ffmpeg is not on PATH; keeping ${wanted.length} older derivative(s)`);
    return;
  }

  let bytesIn = 0;
  let bytesOut = 0;
  for (const { dir, name, out, size } of wanted) {
    const master = path.join(dir, name);
    process.stdout.write(`films: ${name} -> ${path.basename(out)} `);
    await encode(master, out, size);
    bytesIn += fs.statSync(master).size;
    bytesOut += fs.statSync(out).size;
    console.log(`${(fs.statSync(out).size / 1e6).toFixed(1)}MB`);
  }

  const mb = (n) => `${(n / 1e6).toFixed(0)}MB`;
  console.log(`films: ${wanted.length} written, ${mb(bytesIn)} of master -> ${mb(bytesOut)}`);
}

main().catch((error) => {
  console.error("films:", error.message);
  process.exit(1);
});
