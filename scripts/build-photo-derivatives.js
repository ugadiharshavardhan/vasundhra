/* Derives web-sized copies of the salon photography.

   The masters in public/photos are 5464x8192 and ~28MB each: 1.4GB of source
   that no page can serve and no page-turn animation can composite. This writes
   two derivatives per master and never touches the masters, so they stay the
   archive they are.

     web/thumb/  w=760   the gallery grid and the plate index
     web/full/   w=1600  the lightbox, the hero, and the sketchbook leaves

   Re-runs skip files that already exist, so it is cheap to call again after
   dropping new masters in.  --force rebuilds everything. */

const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");

const SRC = path.join(__dirname, "..", "public", "photos");
const OUT = path.join(SRC, "web");
const FORCE = process.argv.includes("--force");

const SIZES = [
  { dir: "thumb", width: 760, quality: 74 },
  { dir: "full", width: 1600, quality: 80 },
];

async function main() {
  const masters = fs
    .readdirSync(SRC)
    .filter((name) => /\.(jpe?g|png)$/i.test(name))
    .sort();

  for (const { dir } of SIZES) fs.mkdirSync(path.join(OUT, dir), { recursive: true });

  let written = 0;
  let skipped = 0;
  const damaged = [];

  for (const name of masters) {
    const stem = name.replace(/\.[^.]+$/, "");
    for (const { dir, width, quality } of SIZES) {
      const dest = path.join(OUT, dir, stem + ".webp");
      if (!FORCE && fs.existsSync(dest)) {
        skipped += 1;
        continue;
      }
      try {
        /* Several masters came off the shared drive truncated. failOn:"none"
           decodes as far as the data goes instead of aborting the whole run;
           the file is still reported so a clean copy can be re-fetched. */
        await sharp(path.join(SRC, name), { failOn: "none" })
          .rotate()
          .resize({ width, withoutEnlargement: true })
          .webp({ quality, effort: 4 })
          .toFile(dest);
        written += 1;
      } catch (error) {
        damaged.push(name + " (" + dir + "): " + error.message);
      }
    }
    process.stdout.write(".");
  }

  console.log("\n" + written + " written, " + skipped + " already present.");
  if (damaged.length) {
    console.log("\n" + damaged.length + " could not be read:");
    for (const line of damaged) console.log("  " + line);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
