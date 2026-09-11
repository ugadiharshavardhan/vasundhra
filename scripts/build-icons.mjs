/* Builds the browser icons from the house mark.
   ══════════════════════════════════════════════════════════════════════

   Run with `npm run icons` after the mark in src/components/Logo.jsx
   changes. The mark's paths are read straight out of Logo.jsx, so the tab
   icon is always the same drawing as the crest in the header.

   - src/app/icon.svg       the mark alone, in the house's earth, on nothing
   - src/app/favicon.ico    the same at 16, 32 and 48px, for /favicon.ico
   - src/app/apple-icon.png the mark on parchment at 180px: a phone's home
                            screen draws transparency as black */

import sharp from "sharp";
import { readFile, writeFile } from "node:fs/promises";

const EARTH = "#9a6a3e";
const PARCHMENT = "#f1e8d7";

const logo = await readFile("src/components/Logo.jsx", "utf8");
const mark = logo.match(/const MARK = \(\s*<>([\s\S]*?)<\/>\s*\);/);
if (!mark) throw new Error("MARK not found in src/components/Logo.jsx");

/* The mark is 46 × 68 in its own units (viewBox -2.02 -2 46.06 68.19); the
   icon is square, so it is centred in a box a little taller than the mark. */
const square = (pad) => {
  const side = 68.19 + pad * 2;
  const cx = -2.02 + 46.06 / 2;
  const cy = -2 + 68.19 / 2;
  return `${(cx - side / 2).toFixed(3)} ${(cy - side / 2).toFixed(3)} ${side.toFixed(3)} ${side.toFixed(3)}`;
};

const svg = (viewBox, background) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" fill="${EARTH}" fill-rule="nonzero">` +
  (background ? `<rect x="-100" y="-100" width="300" height="300" fill="${background}"/>` : "") +
  mark[1].replace(/\s+/g, " ").trim() +
  `</svg>\n`;

await writeFile("src/app/icon.svg", svg(square(2), null));

const png = (size, background, pad) =>
  sharp(Buffer.from(svg(square(pad), background)), { density: 600 }).resize(size, size).png().toBuffer();

await writeFile("src/app/apple-icon.png", await png(180, PARCHMENT, 10));

/* An .ico is a small directory of images; modern ones may simply hold PNGs. */
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map((s) => png(s, null, 2)));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((s, i) => {
  const e = 6 + 16 * i;
  header.writeUInt8(s, e);
  header.writeUInt8(s, e + 1);
  header.writeUInt8(0, e + 2);
  header.writeUInt8(0, e + 3);
  header.writeUInt16LE(1, e + 4);
  header.writeUInt16LE(32, e + 6);
  header.writeUInt32LE(images[i].length, e + 8);
  header.writeUInt32LE(offset, e + 12);
  offset += images[i].length;
});
await writeFile("src/app/favicon.ico", Buffer.concat([header, ...images]));

console.log("icon.svg, apple-icon.png, favicon.ico");
