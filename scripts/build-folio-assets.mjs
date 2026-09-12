/* Builds the landing page's painted-paper assets into public/miniatures/folio/.
   ══════════════════════════════════════════════════════════════════════

   Run with `npm run folio` after replacing any of the source plates.

   1. Ink plates. Each miniature is separated from its own paper: a pixel's
      opacity is how far it sits from the paper colour around it, and its
      colour is un-mixed from that paper. Laid back over the paper it came
      from, the plate looks exactly as painted; laid over any other parchment
      it looks painted onto that one. So the section's ground shows through
      wherever the painter left paper, and pale washes (sky, hills, distant
      palaces) turn half-transparent the way watercolour does.

   2. A deckled edge is baked into every plate's opacity: an irregular,
      feathered falloff, so no painting ever ends in a ruled line.

   3. Ghosts. Small pieces of those plates (a fort, a chhatri, sprays of
      flowers) cut out with a soft vignette, for the quiet sections to carry
      at very low opacity.

   4. A torn-paper edge mask, and a tile of paper grain. */

import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const SRC = "public/miniatures";
const OUT = "public/miniatures/folio";

/* ── noise ──────────────────────────────────────────────────────────── */

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Smooth value noise in [-1, 1], summed over octaves. With a `period`, the
   lattice wraps every `period` units at the first octave (and every
   period × 2ⁿ at the nth, which is the same distance), so a tile cut on
   that period repeats without a seam. */
function fbm(seed, octaves = 4, period = 0) {
  const rand = rng(seed);
  const N = 256;
  const table = Float32Array.from({ length: N * N }, () => rand() * 2 - 1);
  let wrap = N;
  const mod = (a) => ((a % wrap) + wrap) % wrap;
  const lattice = (x, y) => table[(mod(y) * N + mod(x)) | 0];
  const fade = (t) => t * t * (3 - 2 * t);
  const value = (x, y) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const u = fade(x - xi);
    const v = fade(y - yi);
    const a = lattice(xi, yi);
    const b = lattice(xi + 1, yi);
    const c = lattice(xi, yi + 1);
    const d = lattice(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  return (x, y) => {
    let sum = 0;
    let amp = 0.5;
    let freq = 1;
    let norm = 0;
    for (let o = 0; o < octaves; o++) {
      wrap = period ? period * freq : N;
      sum += value(x * freq, y * freq) * amp;
      norm += amp;
      amp *= 0.5;
      freq *= 2;
    }
    return sum / norm;
  };
}

const smooth = (e0, e1, x) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

/* Opacity of a deckled sheet at (u, v) in [0, 1]². `edges` are the feather
   widths as fractions of the side; the noise moves the edge in and out by
   up to `wobble` of that width, so the falloff is ragged rather than ruled. */
function deckle(noise, u, v, aspect, { left, right, top, bottom, wobble = 0.55 }) {
  const n = noise(u * 6 * aspect, v * 6);
  const side = (d, w) => (w <= 0 ? 1 : smooth(0, w, d + n * w * wobble));
  return side(u, left) * side(1 - u, right) * side(v, top) * side(1 - v, bottom);
}

/* ── ink plates ─────────────────────────────────────────────────────── */

const luma = (c) => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];

/* How much a pixel reads as paint rather than paper. One-sided: darker than
   the paper counts, and so does a change of hue or strength of colour, but
   paper that is merely lighter (the pale ground a painter leaves round a
   figure) does not, so it drops away instead of standing as a white halo. */
function inkDistance(C, P) {
  const lc = luma(C);
  const lp = luma(P);
  const dark = Math.max(0, lp - lc);
  const chroma = Math.hypot(C[0] - lc - (P[0] - lp), C[1] - lc - (P[1] - lp), C[2] - lc - (P[2] - lp));
  return dark + chroma * 1.4;
}

/* The paper under a plate is not one colour — it is stained and shaded — so
   it is estimated locally: an average of the nearby pixels that are already
   close to the plate's typical paper, and the global paper where the
   painting is too dense to see any. */
async function paperMap(rgb, width, height, paper, sigma) {
  const count = width * height;
  const masked = Buffer.alloc(count * 3);
  const weight = Buffer.alloc(count);
  for (let i = 0; i < count; i++) {
    const r = rgb[i * 3];
    const g = rgb[i * 3 + 1];
    const b = rgb[i * 3 + 2];
    if (inkDistance([r, g, b], paper) < 16) {
      masked[i * 3] = r;
      masked[i * 3 + 1] = g;
      masked[i * 3 + 2] = b;
      weight[i] = 255;
    }
  }
  // sharp hands a blurred single channel back as three; keep just the one
  const blur = (buf, channels) => {
    const img = sharp(buf, { raw: { width, height, channels } }).blur(sigma);
    return (channels === 1 ? img.extractChannel(0) : img).raw().toBuffer();
  };
  const [sum, w] = await Promise.all([blur(masked, 3), blur(weight, 1)]);
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const k = w[i] / 255;
    for (let c = 0; c < 3; c++) {
      const local = k > 0.02 ? sum[i * 3 + c] / k : paper[c];
      // lean on the global paper where the local estimate is thin
      const trust = smooth(0.02, 0.25, k);
      out[i * 3 + c] = local * trust + paper[c] * (1 - trust);
    }
  }
  return out;
}

async function inkPlate({ file, out, paper, edges, hole, key = [13, 60], width: targetWidth }) {
  let img = sharp(path.join(SRC, file)).removeAlpha();
  if (targetWidth) img = img.resize({ width: targetWidth });
  const { data: rgb, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const local = await paperMap(rgb, width, height, paper, Math.max(width, height) / 40);
  const noise = fbm(width * 31 + height);
  const rgba = Buffer.alloc(width * height * 4);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const C = [rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2]];
      const P = [local[i * 3], local[i * 3 + 1], local[i * 3 + 2]];
      const d = inkDistance(C, P);
      let a = smooth(key[0], key[1], d);

      const u = x / (width - 1);
      const v = y / (height - 1);
      a *= deckle(noise, u, v, width / height, edges);
      if (hole) {
        const e = Math.hypot((u - hole.x) / hole.rx, (v - hole.y) / hole.ry);
        a *= hole.floor + (1 - hole.floor) * smooth(0.55, 1.1, e + noise(u * 9, v * 9) * 0.12);
      }

      const o = i * 4;
      if (a < 1 / 255) continue;
      // Un-mix the paper out of the colour, but never by more than 1/0.55:
      // dividing by a tiny opacity would blow the paper's own grain up
      // into streaks.
      const ak = Math.max(0.55, smooth(key[0], key[1], d));
      for (let c = 0; c < 3; c++) {
        rgba[o + c] = Math.max(0, Math.min(255, Math.round(P[c] + (C[c] - P[c]) / ak)));
      }
      rgba[o + 3] = Math.round(a * 255);
    }
  }

  await sharp(rgba, { raw: { width, height, channels: 4 } })
    .webp({ quality: 84, alphaQuality: 90, effort: 5 })
    .toFile(path.join(OUT, out));
  return { width, height, rgba };
}

/* ── ghosts ─────────────────────────────────────────────────────────── */

/* A piece cut out of an ink plate with its own deckled edge. */
function cut(plate, { left, top, width, height, edges, seed = 7 }) {
  const noise = fbm(seed);
  const crop = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const si = ((top + y) * plate.width + (left + x)) * 4;
      const o = (y * width + x) * 4;
      const f = deckle(noise, x / (width - 1), y / (height - 1), width / height, { wobble: 0.8, ...edges });
      crop[o] = plate.rgba[si];
      crop[o + 1] = plate.rgba[si + 1];
      crop[o + 2] = plate.rgba[si + 2];
      crop[o + 3] = Math.round(plate.rgba[si + 3] * f);
    }
  }
  return { data: crop, width, height };
}

async function ghost(plate, { out, feather = 0.22, ...box }) {
  const edges = { left: feather, right: feather, top: feather, bottom: feather };
  const { data, width, height } = cut(plate, { ...box, edges });
  await sharp(data, { raw: { width, height, channels: 4 } })
    .webp({ quality: 82, alphaQuality: 85, effort: 5 })
    .toFile(path.join(OUT, out));
  console.log(`  ${out}  ${width}×${height}`);
}

/* ── the mural's three windows ──────────────────────────────────────── */

/* The garden mural on the home page is a wall of three cusped arches, and a
   film plays in each opening. Rather than trace those arches by hand, they
   are read out of the painting: everything that frames them — the gold
   columns, the green cusps, the floral border, the balustrade — is strongly
   coloured, and the openings are the pale, barely-tinted landscape, so a
   flood fill from the middle of each arch finds its exact silhouette.

   Three things it needs help with. The fill walks around the grey trees
   and palaces painted inside the openings, which would leave holes for the
   painting to show through the film, so whatever the scan encloses is
   closed after it. The middle opening runs out under the balustrade into
   the lily pool, so the scan stops at the balustrade's own line. And the
   result is pulled in a few pixels, so the film sits inside the painted
   frame instead of against it.

   Out come the mask the films are cut with and, beside it, the box each one
   sits in — written as a file rather than copied into the component, so the
   geometry cannot drift from the mask it belongs to. */
async function archWindows({ file, out, seeds, floor }) {
  const { data, info } = await sharp(path.join(SRC, file)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const limit = Math.round(height * floor);

  const isOpening = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i++) {
    if (((i / width) | 0) >= limit) continue;
    const o = i * channels;
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    const mx = Math.max(r, g, b);
    const mn = Math.min(r, g, b);
    const sat = mx === 0 ? 0 : (mx - mn) / mx;
    isOpening[i] = sat < 0.3 && luma([r, g, b]) > 170 ? 1 : 0;
  }

  const rgba = Buffer.alloc(width * height * 4);
  const boxes = [];

  for (const [sx, sy] of seeds) {
    const seed = Math.round(width * sx) + Math.round(height * sy) * width;
    if (!isOpening[seed]) throw new Error(`no opening under the seed at ${sx}, ${sy}`);
    const seen = new Uint8Array(width * height);
    const stack = [seed];
    let minX = width;
    let maxX = 0;
    let minY = height;
    let maxY = 0;
    while (stack.length) {
      const i = stack.pop();
      if (seen[i] || !isOpening[i]) continue;
      seen[i] = 1;
      const x = i % width;
      const y = (i / width) | 0;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (x > 0) stack.push(i - 1);
      if (x < width - 1) stack.push(i + 1);
      if (y > 0) stack.push(i - width);
      if (y < height - 1) stack.push(i + width);
    }
    /* The scan walked around the grey trees and palaces painted inside the
       opening, which would leave holes for the painting to show through the
       film. They are closed by filling what the scan enclosed and nothing
       else: everything outside the opening is reached from the edge of its
       box, and whatever is left over is a hole. Filling between the first
       and last pixel of each row would close them too, and did — along with
       the peacock standing against the frame, whose head the film then cut
       off, because on those rows the opening and the bird share a span. */
    const bw = maxX - minX + 3;
    const bh = maxY - minY + 3;
    const outside = new Uint8Array(bw * bh);
    const edge = [];
    for (let x = 0; x < bw; x++) edge.push(x, (bh - 1) * bw + x);
    for (let y = 0; y < bh; y++) edge.push(y * bw, y * bw + bw - 1);
    for (const start of edge) {
      if (outside[start]) continue;
      const walk = [start];
      while (walk.length) {
        const i = walk.pop();
        if (outside[i]) continue;
        const bx = i % bw;
        const by = (i / bw) | 0;
        const px = minX - 1 + bx;
        const py = minY - 1 + by;
        if (px >= 0 && py >= 0 && px < width && py < height && seen[py * width + px]) continue;
        outside[i] = 1;
        if (bx > 0) walk.push(i - 1);
        if (bx < bw - 1) walk.push(i + 1);
        if (by > 0) walk.push(i - bw);
        if (by < bh - 1) walk.push(i + bw);
      }
    }
    const solid = new Uint8Array(width * height);
    for (let by = 1; by < bh - 1; by++) {
      for (let bx = 1; bx < bw - 1; bx++) {
        if (outside[by * bw + bx]) continue;
        solid[(minY - 1 + by) * width + (minX - 1 + bx)] = 1;
      }
    }

    /* Pulled in a little, so the film sits inside the painted frame rather
       than up against the gold, which read as a cut edge wherever the two
       met. A separable minimum over a small square: the cheap erosion. */
    const inset = Math.max(2, Math.round(width / 700));
    const shrunk = new Uint8Array(width * height);
    const tmp = new Uint8Array(width * height);
    for (let y = minY - 1; y <= maxY + 1; y++) {
      if (y < 0 || y >= height) continue;
      for (let x = minX - 1; x <= maxX + 1; x++) {
        if (x < 0 || x >= width) continue;
        let keep = 1;
        for (let d = -inset; d <= inset && keep; d++) {
          const xx = x + d;
          if (xx < 0 || xx >= width || !solid[y * width + xx]) keep = 0;
        }
        tmp[y * width + x] = keep;
      }
    }
    for (let y = minY - 1; y <= maxY + 1; y++) {
      if (y < 0 || y >= height) continue;
      for (let x = minX - 1; x <= maxX + 1; x++) {
        if (x < 0 || x >= width) continue;
        let keep = 1;
        for (let d = -inset; d <= inset && keep; d++) {
          const yy = y + d;
          if (yy < 0 || yy >= height || !tmp[yy * width + x]) keep = 0;
        }
        shrunk[y * width + x] = keep;
      }
    }
    for (let i = 0; i < width * height; i++) if (shrunk[i]) rgba[i * 4 + 3] = 255;
    boxes.push({
      left: +((minX / width) * 100).toFixed(2),
      top: +((minY / height) * 100).toFixed(2),
      width: +(((maxX - minX + 1) / width) * 100).toFixed(2),
      height: +(((maxY - minY + 1) / height) * 100).toFixed(2),
    });
  }

  await sharp(rgba, { raw: { width, height, channels: 4 } }).png().toFile(path.join(OUT, out));

  /* One opening on its own, for a phone: there the wall is too wide to put
     a film in, so the three are stood one under another in this shape. */
  const one = boxes[1];
  const crop = {
    left: Math.round((one.left / 100) * width),
    top: Math.round((one.top / 100) * height),
    width: Math.round((one.width / 100) * width),
    height: Math.round((one.height / 100) * height),
  };
  await sharp(rgba, { raw: { width, height, channels: 4 } })
    .extract(crop)
    .png()
    .toFile(path.join(OUT, "arch.png"));

  /* ...and the painting behind that one opening, so a film stood on its own
     on a phone has the same landscape waiting in it as the wall does. */
  await sharp(path.join(SRC, file))
    .extract(crop)
    .webp({ quality: 86, effort: 5 })
    .toFile(path.join(OUT, "arch-view.webp"));

  await writeFile(
    path.join(OUT, "arches.json"),
    `${JSON.stringify({ boxes, one: { width: crop.width, height: crop.height } }, null, 2)}
`,
  );
  return { width, height, boxes };
}

/* ── paper edge and grain ───────────────────────────────────────────── */

/* A horizontal tear: opaque below a ragged line, with a short fibrous
   falloff. Used as a mask, so the colour is the element's own. */
async function tearMask() {
  const width = 2400;
  const height = 120;
  const noise = fbm(1913, 6);
  const fibre = fbm(77, 3);
  const buf = Buffer.alloc(width * height * 4);
  for (let x = 0; x < width; x++) {
    const edge = height * (0.5 + noise(x / 140, 0.5) * 0.55 + noise(x / 18, 3.3) * 0.08);
    for (let y = 0; y < height; y++) {
      const soft = 2.5 + (fibre(x / 6, y / 6) + 1) * 2.5;
      const a = smooth(edge - soft, edge + soft, y);
      const o = (y * width + x) * 4;
      buf[o] = buf[o + 1] = buf[o + 2] = 0;
      buf[o + 3] = Math.round(a * 255);
    }
  }
  await sharp(buf, { raw: { width, height, channels: 4 } }).png().toFile(path.join(OUT, "tear.png"));
  console.log("  tear.png");
}

/* Paper grain: fine tooth, a few longer fibres, and faint mottling, in a
   warm umber with alpha, so it darkens whatever parchment it lies on by
   the same small amount. The mottling wraps on the tile's own edge (four
   noise cells across it), so the tile repeats without a seam. */
async function grain() {
  const size = 256;
  const tooth = rng(4242);
  const mottle = fbm(9, 3, 4);
  const buf = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const o = (y * size + x) * 4;
      const m = (mottle((x / size) * 4, (y / size) * 4) + 1) / 2;
      const t = tooth();
      const a = 0.018 + m * 0.03 + (t > 0.93 ? (t - 0.93) * 1.1 : 0);
      buf[o] = 92;
      buf[o + 1] = 64;
      buf[o + 2] = 36;
      buf[o + 3] = Math.round(Math.min(1, a) * 255);
    }
  }
  await sharp(buf, { raw: { width: size, height: size, channels: 4 } })
    .png()
    .toFile(path.join(OUT, "grain.png"));
  console.log("  grain.png");
}

/* ── build ──────────────────────────────────────────────────────────── */

await mkdir(OUT, { recursive: true });

console.log("ink plates");
const arcade = await inkPlate({
  file: "bg-image.png",
  out: "arcade.webp",
  paper: [238, 228, 210],
  // the lady and the rider are painted hard against the sides
  edges: { left: 0.015, right: 0.015, top: 0.07, bottom: 0.2 },
});
console.log(`  arcade.webp  ${arcade.width}×${arcade.height}`);

const garden = await inkPlate({
  file: "our-story.png",
  out: "garden.webp",
  paper: [243, 233, 216],
  edges: { left: 0.02, right: 0.02, top: 0.13, bottom: 0.15 },
});
console.log(`  garden.webp  ${garden.width}×${garden.height}`);

const lake = await inkPlate({
  file: "achivementsbg.png",
  out: "lake.webp",
  paper: [243, 222, 190],
  edges: { left: 0.02, right: 0.02, top: 0.1, bottom: 0.14 },
  // behind the rail of cards the painting thins to a whisper
  hole: { x: 0.5, y: 0.6, rx: 0.36, ry: 0.5, floor: 0.12 },
});
console.log(`  lake.webp  ${lake.width}×${lake.height}`);

/* The masthead. Drawn on its own cream, which is not this page's cream, so
   it is keyed like every other plate: its paper drops out and the sheet the
   home page is painted on shows through the whole of it. The key opens much
   lower than the miniatures' — this is pencil on cream, not gouache, and at
   the default the lightest of the trees and the jewels came away with the
   paper. */
const hero = await inkPlate({
  file: "vasundhara-hero.png",
  out: "hero.webp",
  paper: [244, 227, 199],
  key: [3, 26],
  edges: { left: 0.05, right: 0.05, top: 0.06, bottom: 0.1 },
});
console.log(`  hero.webp  ${hero.width}×${hero.height}`);

console.log("ghosts");
const lakeFull = await inkPlate({
  file: "achivementsbg.png",
  out: "_lake-full.webp",
  paper: [243, 222, 190],
  edges: { left: 0, right: 0, top: 0, bottom: 0 },
});
const gardenFull = await inkPlate({
  file: "our-story.png",
  out: "_garden-full.webp",
  paper: [243, 233, 216],
  edges: { left: 0, right: 0, top: 0, bottom: 0 },
});

await ghost(lakeFull, { out: "ghost-fort.webp", left: 0, top: 230, width: 720, height: 440, seed: 11 });
await ghost(lakeFull, { out: "ghost-chhatri.webp", left: 1560, top: 60, width: 259, height: 560, feather: 0.18, seed: 13 });
await ghost(lakeFull, { out: "ghost-flowers-left.webp", left: 120, top: 560, width: 560, height: 258, seed: 14 });
await ghost(lakeFull, { out: "ghost-flowers-right.webp", left: 1180, top: 560, width: 560, height: 258, seed: 15 });
await ghost(lakeFull, { out: "ghost-bough.webp", left: 1440, top: 0, width: 379, height: 330, seed: 16 });
// the lotus plants beside the lady's balustrade
await ghost(gardenFull, { out: "ghost-lotuses.webp", left: 215, top: 580, width: 260, height: 307, seed: 19 });

console.log("the mural's windows");
const windows = await archWindows({
  file: "ourstorybg.png",
  out: "arches.png",
  // the middle of each arch, as a fraction of the painting
  seeds: [
    [0.205, 0.38],
    [0.495, 0.38],
    [0.782, 0.38],
  ],
  // the balustrade, which is where an opening ends
  floor: 0.812,
});
console.log(`  arches.png, arch.png, arches.json  ${windows.boxes.length} openings`);

console.log("paper");
await tearMask();
await grain();

// the full-bleed intermediates are only for cutting ghosts from
const { rm } = await import("node:fs/promises");
await Promise.all(
  ["_lake-full.webp", "_garden-full.webp"].map((f) => rm(path.join(OUT, f)))
);
