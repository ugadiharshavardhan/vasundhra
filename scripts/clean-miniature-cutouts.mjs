/* Cleans the sticker-style miniatures into plain cutouts.
   ══════════════════════════════════════════════════════════════════════

   The lady-with-parrot, lily and lotus plates in public/miniatures were
   exported as die-cut stickers: the painted figure, a transparent gap, a
   grey bevel ring round the outside, and a faint drop shadow under that.
   On the site's tan paper the ring reads as a grey outline floating round
   each figure. This strips the ring and the shadow and keeps the painting.

   What counts as "sticker" rather than "painting": a pixel that is nearly
   transparent (the shadow and the gap), or a neutral grey/white (the ring —
   its channels sit within a few units of each other, where even the palest
   painted cream is warmer than that). Those pixels are grouped into
   connected regions, and a region is removed only if it touches a
   transparent pixel — so the ring and the gaps go, but a white stripe
   painted inside the figure, which is walled in by paint, stays.

   The plants are the exception. The sticker fill also got trapped between
   their petals and stems, walled in on every side, and nothing in a lily
   or a lotus is painted a neutral white — so for those two every
   sticker-coloured region goes, enclosed or not. The lady keeps the rule
   above, because her skirt has white stripes painted into it.

   Writes to public/miniatures/cutouts/, trimmed to the figure. The
   originals are left as they are.

   Run: node scripts/clean-miniature-cutouts.mjs */

import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const SRC = "public/miniatures";
const OUT = "public/miniatures/cutouts";
const FILES = [
  { file: "lady-parrot.webp", enclosed: false },
  { file: "lily-plant.webp", enclosed: true },
  { file: "lotus-flower.webp", enclosed: true },
];

const SHADOW_ALPHA = 40; // below this a pixel is shadow or gap, not paint
const GREY_SPREAD = 8; // max − min channel: a neutral grey or white
const GREY_LUMA = 130; // the ring's darkest shading, and everything lighter

await mkdir(OUT, { recursive: true });

for (const { file, enclosed } of FILES) {
  const { data, info } = await sharp(`${SRC}/${file}`)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const N = W * H;

  const isSticker = new Uint8Array(N);
  const isClear = new Uint8Array(N);
  for (let p = 0; p < N; p++) {
    const i = p * 4;
    const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
    const spread = Math.max(r, g, b) - Math.min(r, g, b);
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    isClear[p] = a < SHADOW_ALPHA ? 1 : 0;
    isSticker[p] = isClear[p] || (spread <= GREY_SPREAD && luma >= GREY_LUMA) ? 1 : 0;
  }

  // Connected regions of sticker pixels; drop the ones that touch clear.
  const seen = new Uint8Array(N);
  const stack = new Int32Array(N);
  let removed = 0;
  for (let start = 0; start < N; start++) {
    if (!isSticker[start] || seen[start]) continue;
    const region = [];
    let touchesClear = false;
    let top = 0;
    stack[top++] = start;
    seen[start] = 1;
    while (top) {
      const p = stack[--top];
      region.push(p);
      if (isClear[p]) touchesClear = true;
      const x = p % W;
      const y = (p - x) / W;
      const next = [
        x > 0 ? p - 1 : -1,
        x < W - 1 ? p + 1 : -1,
        y > 0 ? p - W : -1,
        y < H - 1 ? p + W : -1,
      ];
      for (const q of next) {
        if (q >= 0 && isSticker[q] && !seen[q]) {
          seen[q] = 1;
          stack[top++] = q;
        }
      }
    }
    if (touchesClear || enclosed) {
      for (const p of region) {
        if (data[p * 4 + 3]) removed++;
        data[p * 4 + 3] = 0;
      }
    }
  }

  // Transparent means (0,0,0,0) everywhere, so the trim sees one colour.
  for (let p = 0; p < N; p++) {
    if (!data[p * 4 + 3]) data[p * 4] = data[p * 4 + 1] = data[p * 4 + 2] = 0;
  }

  const out = `${OUT}/${file}`;
  const { width, height } = await sharp(data, { raw: { width: W, height: H, channels: 4 } })
    .trim({ threshold: 0 })
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(out);
  console.log(`${file}: ${removed} sticker pixels removed → ${out} (${width}×${height})`);
}
