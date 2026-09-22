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

   4. A torn-paper edge mask, and a tile of paper grain.

   5. Pencil sketches for the masthead: the entrance photograph and three of
      the paintings redrawn as sepia line and wash, ink only. */

import sharp from "sharp";
import { mkdir, writeFile, stat, watch as watchDir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), "..");
const SRC = path.join(ROOT, "public/miniatures");
const OUT = path.join(ROOT, "public/miniatures/folio");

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

async function ghost(plate, { out, feather = 0.22, edges: sides, ...box }) {
  const edges = { left: feather, right: feather, top: feather, bottom: feather, ...sides };
  const { data, width, height } = cut(plate, { ...box, edges });
  await sharp(data, { raw: { width, height, channels: 4 } })
    .webp({ quality: 82, alphaQuality: 85, effort: 5 })
    .toFile(path.join(OUT, out));
  console.log(`  ${out}  ${width}×${height}`);
}

/* ── pencil sketches ────────────────────────────────────────────────── */

/* A photograph or a painting redrawn as a sepia pencil sketch, for the
   masthead. The line is the classic dodge: the picture's grey divided by a
   blurred negative of itself, which leaves paper wherever the tone is flat
   and draws a stroke wherever it turns. Under the line lies a light wash of
   the picture's own tone, so a dark door reads as shaded, not as an outline.

   The result is ink only: one sepia, carried in the opacity, with no paper
   in it at all, so it lies on any tone of the sheet. A source that already
   has its paper taken out (the paintings in art/) keeps its own alpha on top
   of that. Where the sketch fades into the page is the component's business,
   not this one's: it depends on how the window crops it. */
async function pencilPlate({ file, out, width: targetWidth, blur = 6, gain = 2, wash = 0.3, ink = [92, 68, 44] }) {
  let img = sharp(path.join(SRC, file)).ensureAlpha();
  if (targetWidth) img = img.resize({ width: targetWidth, withoutEnlargement: true });
  const { data: src, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const count = width * height;

  // the grey, taken over white wherever the source is transparent
  const gray = Buffer.alloc(count);
  for (let i = 0; i < count; i++) {
    const a = src[i * 4 + 3] / 255;
    const l = 0.299 * src[i * 4] + 0.587 * src[i * 4 + 1] + 0.114 * src[i * 4 + 2];
    gray[i] = Math.round(l * a + 255 * (1 - a));
  }
  const negative = Buffer.from(gray.map((v) => 255 - v));
  const soft = await sharp(negative, { raw: { width, height, channels: 1 } })
    .blur(blur)
    .extractChannel(0)
    .raw()
    .toBuffer();

  const rgba = Buffer.alloc(count * 4);
  for (let i = 0; i < count; i++) {
    const dodge = Math.min(255, (gray[i] * 256) / (256 - soft[i]));
    const line = Math.min(1, Math.pow(1 - dodge / 255, 0.85) * gain);
    const tone = (1 - gray[i] / 255) * wash;
    const a = Math.min(1, line + tone) * (src[i * 4 + 3] / 255);
    const o = i * 4;
    rgba[o] = ink[0];
    rgba[o + 1] = ink[1];
    rgba[o + 2] = ink[2];
    rgba[o + 3] = Math.round(a * 255);
  }

  await sharp(rgba, { raw: { width, height, channels: 4 } })
    .webp({ quality: 82, alphaQuality: 82, effort: 5 })
    .toFile(path.join(OUT, out));
  console.log(`  ${out}  ${width}×${height}`);
}

/* Spread a mask out by `r` or pull it in by `r`, over the box it lies in
   (padded, so a spread can reach outside it). Separable — a pass across and
   a pass down — which is what makes a square kernel this size affordable at
   all: a maximum for the spread, a minimum for the pull-in, and the same two
   passes either way. */
function morph(mask, { width, height, box, r, grow = false }) {
  const pad = grow ? r : 0;
  const pass = (src, dst, across) => {
    for (let y = box.top - pad; y <= box.bottom + pad; y++) {
      if (y < 0 || y >= height) continue;
      for (let x = box.left - pad; x <= box.right + pad; x++) {
        if (x < 0 || x >= width) continue;
        let hit = grow ? 0 : 1;
        for (let d = -r; d <= r; d++) {
          const xx = across ? x + d : x;
          const yy = across ? y : y + d;
          const off = xx < 0 || xx >= width || yy < 0 || yy >= height;
          if (grow) {
            if (!off && src[yy * width + xx]) {
              hit = 1;
              break;
            }
          } else if (off || !src[yy * width + xx]) {
            hit = 0;
            break;
          }
        }
        dst[y * width + x] = hit;
      }
    }
  };
  const halfway = new Uint8Array(width * height);
  const done = new Uint8Array(width * height);
  pass(mask, halfway, true);
  pass(halfway, done, false);
  return done;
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

   `trim` is the part of the painting the wall is actually built from, as
   fractions of the delivered artwork. Whatever a painting carries that is
   not the arcade — a figure in a panel down each side, a long pool under
   the balustrade, an ornamental band — pushes the arches, and so the films
   in them, into the middle of the screen; trimmed away, the same band of
   screen gives each opening a good deal more of it. How much there is to
   take depends on the painting, so the numbers live with the painting in
   the task below, not here. Everything after this works in the trimmed
   frame, so the openings are found in it and the boxes come out as
   fractions of it; `seeds` and `floor` stay in the coordinates of the
   artwork as delivered, which are the ones anyone would measure off the
   file.

   Out come the wall itself, the mask the films are cut with and, beside it,
   the box each one sits in — written as files rather than copied into the
   component, so the geometry cannot drift from the mask it belongs to. */
async function archWindows({ file, out, seeds, floor, trim }) {
  const source = sharp(path.join(SRC, file)).removeAlpha();
  const whole = await source.metadata();
  const area = {
    left: Math.round(whole.width * trim.left),
    top: Math.round(whole.height * trim.top),
    width: Math.round(whole.width * (trim.right - trim.left)),
    height: Math.round(whole.height * (trim.bottom - trim.top)),
  };
  const { data, info } = await source.extract(area).raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const intoFrame = ([x, y]) => [
    (x - trim.left) / (trim.right - trim.left),
    (y - trim.top) / (trim.bottom - trim.top),
  ];
  seeds = seeds.map(intoFrame);
  const limit = Math.round(height * intoFrame([0, floor])[1]);

  /* The wall as the page shows it: the trimmed painting, in the same frame
     as the mask and the boxes. The component imports this rather than the
     artwork, so a re-trim carries to the page with everything else. */
  await sharp(data, { raw: { width, height, channels } })
    .webp({ quality: 88, effort: 5 })
    .toFile(path.join(OUT, "wall.webp"));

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

    /* Leaves are painted hanging over the lip of an arch — jasmine in one
       painting, a spray over the cusp in another. Their flowers are pale
       enough to scan as opening, their leaves are not, so the scan leaves a
       scatter of leaf-shaped holes a little way inside the opening, and a
       hole in the film is a bright chip of bare paper over a moving picture,
       which is the one thing in this section the eye goes to first. They are
       closed: the opening is spread by a leaf's width and pulled back by the
       same, which fills anything narrower than a leaf and leaves the cusps,
       which are several times that, where they were. */
    const box = { left: minX - 1, top: minY - 1, right: maxX + 1, bottom: maxY + 1 };
    const leaf = Math.max(3, Math.round(width / 62));
    const inset = Math.max(2, Math.round(width / 700));
    const closed = morph(morph(solid, { width, height, box, r: leaf, grow: true }), {
      width,
      height,
      box,
      r: leaf,
    });

    /* The window is the whole opening, down to the floor the arcade stands
       on — not just the part of it the painter left as sky.

       Painters fill the bottom of a window: flowering shrubs across the foot
       of one arch, a bank of leaves across another, and those are as solid
       to the scan as the frame is. So the scan stops at the top of the
       planting and the film stops with it, half way down the opening, on a
       ruled line with painted white garden below it. What the section wants
       is the opposite — the film is the view out of the window, and the
       planting is in front of the view.

       So every column of the window is carried from wherever the opening
       first appears in it down to the floor. Sideways it is the scan's own
       silhouette that decides: a column the frame fills from top to bottom
       is never opened, so the pier between two arches stays a pier. What
       gets carried down is only ever inside the arch — and that leaves the
       cusped head exactly as painted, because the carry starts wherever the
       opening starts in that column and never above it. */
    const filled = new Uint8Array(width * height);
    for (let x = minX; x <= maxX; x++) {
      let head = -1;
      for (let y = minY; y <= limit && head < 0; y++) if (closed[y * width + x]) head = y;
      if (head < 0) continue;
      for (let y = head; y <= limit; y++) filled[y * width + x] = 1;
    }

    /* Pulled in a little, so the film sits inside the painted frame rather
       than up against the gold, which read as a cut edge wherever the two
       met. */
    const shrunk = morph(filled, {
      width,
      height,
      box: { ...box, bottom: limit + 1 },
      r: inset,
    });

    /* The box is read back off the finished mask rather than off the scan,
       so what the component positions is exactly what the mask cuts. */
    let left = width;
    let right = 0;
    let top = height;
    let foot = 0;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (!shrunk[y * width + x]) continue;
        rgba[(y * width + x) * 4 + 3] = 255;
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        if (y > foot) foot = y;
      }
    }
    boxes.push({
      left: +((left / width) * 100).toFixed(2),
      top: +((top / height) * 100).toFixed(2),
      width: +(((right - left + 1) / width) * 100).toFixed(2),
      height: +(((foot - top + 1) / height) * 100).toFixed(2),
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
  await sharp(data, { raw: { width, height, channels } })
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

/* ── the mobile mural's windows ─────────────────────────────────────── */

/* The phone painting (ourstory-mobile.png) stacks the same three arches one
   under another instead of standing them side by side, and it is drawn in
   one soft wash — gold on cream throughout — so the colour test archWindows
   uses to find an opening (dark or strongly coloured is paint, pale and
   flat is paper) finds no edge here: the carved frame is barely darker than
   the sky inside it. What does separate them is texture rather than
   colour — the frame is carved in relief and the trees are drawn in fine
   strokes, so both have real local contrast, while the sky each opening
   frames is close to flat. So the opening is found by local variance
   (a pixel's neighbourhood in a small window) rather than by distance from
   a paper colour, and the fill, the leaf-closing and the carry to the floor
   below it are the same steps archWindows takes once it has that mask. */
async function localVariance(gray, width, height, radius) {
  const sum = new Float64Array((width + 1) * (height + 1));
  const sumSq = new Float64Array((width + 1) * (height + 1));
  for (let y = 0; y < height; y++) {
    let rowSum = 0;
    let rowSumSq = 0;
    for (let x = 0; x < width; x++) {
      const v = gray[y * width + x];
      rowSum += v;
      rowSumSq += v * v;
      sum[(y + 1) * (width + 1) + (x + 1)] = sum[y * (width + 1) + (x + 1)] + rowSum;
      sumSq[(y + 1) * (width + 1) + (x + 1)] = sumSq[y * (width + 1) + (x + 1)] + rowSumSq;
    }
  }
  const variance = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    const y0 = Math.max(0, y - radius);
    const y1 = Math.min(height - 1, y + radius);
    for (let x = 0; x < width; x++) {
      const x0 = Math.max(0, x - radius);
      const x1 = Math.min(width - 1, x + radius);
      const n = (x1 - x0 + 1) * (y1 - y0 + 1);
      const A = y0 * (width + 1) + x0;
      const B = y0 * (width + 1) + (x1 + 1);
      const C = (y1 + 1) * (width + 1) + x0;
      const D = (y1 + 1) * (width + 1) + (x1 + 1);
      const s = sum[D] - sum[B] - sum[C] + sum[A];
      const sq = sumSq[D] - sumSq[B] - sumSq[C] + sumSq[A];
      const mean = s / n;
      variance[y * width + x] = sq / n - mean * mean;
    }
  }
  return variance;
}

async function mobileArchWindows({ file, out, seeds, threshold = 20, leafFrac = 62 }) {
  const source = sharp(path.join(SRC, file)).removeAlpha();
  const { data: gray, info } = await source
    .clone()
    .grayscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;

  const variance = await localVariance(gray, width, height, 4);
  const isOpening = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i++) isOpening[i] = variance[i] < threshold ? 1 : 0;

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

    // close the holes the trees leave in the fill (see archWindows)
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

    const box = { left: minX - 1, top: minY - 1, right: maxX + 1, bottom: maxY + 1 };
    const leaf = Math.max(3, Math.round(width / leafFrac));
    const inset = Math.max(2, Math.round(width / 700));
    const closed = morph(morph(solid, { width, height, box, r: leaf, grow: true }), {
      width,
      height,
      box,
      r: leaf,
    });

    // carried down to the floor of its own opening, as archWindows does
    const filled = new Uint8Array(width * height);
    for (let x = minX; x <= maxX; x++) {
      let head = -1;
      for (let y = minY; y <= maxY && head < 0; y++) if (closed[y * width + x]) head = y;
      if (head < 0) continue;
      for (let y = head; y <= maxY; y++) filled[y * width + x] = 1;
    }

    const shrunk = morph(filled, { width, height, box, r: inset });

    let left = width;
    let right = 0;
    let top = height;
    let foot = 0;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (!shrunk[y * width + x]) continue;
        rgba[(y * width + x) * 4 + 3] = 255;
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        if (y > foot) foot = y;
      }
    }
    boxes.push({
      left: +((left / width) * 100).toFixed(2),
      top: +((top / height) * 100).toFixed(2),
      width: +(((right - left + 1) / width) * 100).toFixed(2),
      height: +(((foot - top + 1) / height) * 100).toFixed(2),
    });
  }

  await sharp(rgba, { raw: { width, height, channels: 4 } }).png().toFile(path.join(OUT, out));
  await writeFile(path.join(OUT, "arches-mobile.json"), `${JSON.stringify({ boxes }, null, 2)}\n`);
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

/* ── what is built from what ────────────────────────────────────────── */

/* Every derived file is listed against the miniatures it is drawn from, so
   the build can tell what a change in public/miniatures has invalidated and
   redraw only that. Swapping the masthead drawing re-keys the masthead and
   nothing else, which is what makes it cheap enough to run on every
   `npm run dev` and on every save while the server is up. */
const TASKS = [
  {
    name: "arcade",
    from: ["bg-image.png"],
    makes: ["arcade.webp"],
    async run() {
      const plate = await inkPlate({
        file: "bg-image.png",
        out: "arcade.webp",
        paper: [238, 228, 210],
        // the lady and the rider are painted hard against the sides
        edges: { left: 0.015, right: 0.015, top: 0.07, bottom: 0.2 },
      });
      console.log(`  arcade.webp  ${plate.width}×${plate.height}`);
    },
  },
  {
    name: "garden",
    from: ["our-story.png"],
    makes: ["garden.webp"],
    async run() {
      const plate = await inkPlate({
        file: "our-story.png",
        out: "garden.webp",
        paper: [243, 233, 216],
        edges: { left: 0.02, right: 0.02, top: 0.13, bottom: 0.15 },
      });
      console.log(`  garden.webp  ${plate.width}×${plate.height}`);
    },
  },
  {
    name: "lake",
    from: ["achivementsbg.png"],
    makes: ["lake.webp"],
    async run() {
      const plate = await inkPlate({
        file: "achivementsbg.png",
        out: "lake.webp",
        paper: [243, 222, 190],
        edges: { left: 0.02, right: 0.02, top: 0.1, bottom: 0.14 },
        // behind the rail of cards the painting thins to a whisper
        hole: { x: 0.5, y: 0.6, rx: 0.36, ry: 0.5, floor: 0.12 },
      });
      console.log(`  lake.webp  ${plate.width}×${plate.height}`);
    },
  },
  {
    /* The masthead. Drawn on its own cream, which is not this page's cream,
       so it is keyed like every other plate: its paper drops out and the
       sheet the home page is painted on shows through the whole of it. The
       key opens much lower than the miniatures' — this is pencil on cream,
       not gouache, and at the default the lightest of the trees and the
       jewels came away with the paper.

       It is laid full-bleed across the masthead, so its own deckled edge is
       cropped away at the sides; the fade that hides that crop is in the
       component (folio-soft-ends), not baked here, because where the crop
       falls depends on the window. */
    name: "masthead",
    from: ["vasundhara-hero.png"],
    makes: ["hero.webp"],
    async run() {
      const plate = await inkPlate({
        file: "vasundhara-hero.png",
        out: "hero.webp",
        paper: [244, 227, 199],
        key: [3, 26],
        edges: { left: 0.05, right: 0.05, top: 0.06, bottom: 0.1 },
      });
      console.log(`  hero.webp  ${plate.width}×${plate.height}`);
    },
  },
  {
    /* The masthead's sketches: the house's entrance photograph redrawn in
       pencil as the drawing behind the words, and three of the paintings
       redrawn the same way for its margins, so the whole masthead is one
       hand's sketchbook rather than a photograph and some paintings. The
       photograph is washed more lightly than the paintings: its doors and
       windows are near black, and at the paintings' wash they came out as
       solid blocks. */
    name: "masthead sketches",
    from: [
      "hero_bg.png",
      "art/fort-deer.webp",
      "art/peacock-chhatri.webp",
      "art/bough-dome.webp",
    ],
    makes: [
      "sketch-entrance.webp",
      "sketch-fort.webp",
      "sketch-peacock.webp",
      "sketch-bough.webp",
    ],
    async run() {
      await pencilPlate({ file: "hero_bg.png", out: "sketch-entrance.webp", width: 1600, blur: 10, gain: 1.8, wash: 0.16 });
      await pencilPlate({ file: "art/fort-deer.webp", out: "sketch-fort.webp" });
      await pencilPlate({ file: "art/peacock-chhatri.webp", out: "sketch-peacock.webp" });
      await pencilPlate({ file: "art/bough-dome.webp", out: "sketch-bough.webp" });
    },
  },
  {
    name: "ghosts",
    from: ["achivementsbg.png", "our-story.png"],
    makes: [
      "ghost-fort.webp",
      "ghost-chhatri.webp",
      "ghost-flowers-left.webp",
      "ghost-flowers-right.webp",
      "ghost-bough.webp",
      "ghost-lotuses.webp",
    ],
    async run() {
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

      // the full-bleed intermediates are only for cutting ghosts from
      await Promise.all(
        ["_lake-full.webp", "_garden-full.webp"].map((f) => rm(path.join(OUT, f), { force: true }))
      );
    },
  },
  {
    /* The cuttings, for a phone.
       ─────────────────────────────────────────────────────────────────
       Both panoramas are painted the same way: a group of figures hard
       against the left edge, another hard against the right, and a wide
       field of bare parchment between them for the words to stand in.
       That field is the whole point of them at desktop width, and the
       whole trouble with them on a phone — laid across the head of a
       section a quarter of their width, the figures shrink to thumbnails
       and the empty middle becomes a band of nothing between the
       painting and the words, so the section reads as a picture with a
       page under it rather than as one painted page.

       So on a phone the panorama is not laid down at all. It is cut into
       the groups it was painted as, and those are set into the corners of
       the section at the size they want to be, with the words between and
       over them. The empty middle is not cut at all: on a phone the
       section's own content is what stands in it.

       Each cutting keeps the plate's ink — it is the same painting, not a
       ghost of one — and is feathered hardest on the side that faces the
       words, so it dies away into the parchment rather than ending. The
       side that faces the edge of the screen is barely feathered: it is
       hung past the edge, so that edge is never seen and a feather there
       would only waste the figure. */
    name: "mobile cuttings",
    from: ["bg-image.png", "our-story.png"],
    makes: [
      "cut-arcade-lady.webp",
      "cut-arcade-rider.webp",
      "cut-garden-lady.webp",
      "cut-garden-pavilion.webp",
    ],
    async run() {
      const arcadeFull = await inkPlate({
        file: "bg-image.png",
        out: "_arcade-full.webp",
        paper: [238, 228, 210],
        edges: { left: 0, right: 0, top: 0, bottom: 0 },
      });
      const gardenFull = await inkPlate({
        file: "our-story.png",
        out: "_garden-full.webp",
        paper: [243, 233, 216],
        edges: { left: 0, right: 0, top: 0, bottom: 0 },
      });

      // the lady with her parrot, her tree and her peacock, at the left
      await ghost(arcadeFull, {
        out: "cut-arcade-lady.webp",
        left: 0,
        top: 0,
        width: 430,
        height: 724,
        edges: { left: 0.02, right: 0.3, top: 0.05, bottom: 0.14 },
        seed: 31,
      });
      // the falconer on his horse, his tree and the pillar behind him
      await ghost(arcadeFull, {
        out: "cut-arcade-rider.webp",
        left: 1700,
        top: 0,
        width: 472,
        height: 724,
        edges: { left: 0.3, right: 0.02, top: 0.05, bottom: 0.14 },
        seed: 32,
      });
      // the lady on her balustrade, under the flowering tree
      await ghost(gardenFull, {
        out: "cut-garden-lady.webp",
        left: 0,
        top: 0,
        width: 430,
        height: 887,
        edges: { left: 0.02, right: 0.3, top: 0.1, bottom: 0.16 },
        seed: 33,
      });
      // the chhatri with its peacock, and the hills it stands over
      await ghost(gardenFull, {
        out: "cut-garden-pavilion.webp",
        left: 1370,
        top: 270,
        width: 404,
        height: 617,
        edges: { left: 0.3, right: 0.02, top: 0.18, bottom: 0.14 },
        seed: 34,
      });

      await Promise.all(
        ["_arcade-full.webp", "_garden-full.webp"].map((f) =>
          rm(path.join(OUT, f), { force: true }),
        ),
      );
    },
  },
  {
    name: "the mural's windows",
    from: ["ourstorybg.png"],
    makes: ["wall.webp", "arches.png", "arch.png", "arch-view.webp", "arches.json"],
    async run() {
      const windows = await archWindows({
        file: "ourstorybg.png",
        out: "arches.png",
        // the middle of each arch, as a fraction of the painting
        seeds: [
          [0.205, 0.38],
          [0.495, 0.38],
          [0.782, 0.38],
        ],
        // the floor the arcade stands on, which is where a window ends
        floor: 0.941,
        /* This painting is all arcade: the outer two arches stand within a
           few percent of its edges and it finishes itself top and bottom, so
           there is nothing here to take. Taking even the ornamental band
           down either side bought each opening two points of screen width
           and cost the outer arches the frame on their outer side, which is
           not a trade. The knob stays for the next painting. */
        trim: { left: 0, right: 1, top: 0, bottom: 1 },
      });
      console.log(`  wall.webp, arches.png, arch.png, arches.json  ${windows.boxes.length} openings`);
    },
  },
  {
    name: "the mobile mural's windows",
    from: ["ourstory-mobile.png"],
    makes: ["arches-mobile.png", "arches-mobile.json"],
    async run() {
      const windows = await mobileArchWindows({
        file: "ourstory-mobile.png",
        out: "arches-mobile.png",
        // the middle of the sky each arch frames, as a fraction of the painting
        seeds: [
          [0.5, 0.06],
          [0.5, 0.375],
          [0.5, 0.69],
        ],
      });
      console.log(`  arches-mobile.png, arches-mobile.json  ${windows.boxes.length} openings`);
    },
  },
  {
    // drawn from noise rather than from a miniature: only ever missing
    name: "paper",
    from: [],
    makes: ["tear.png", "grain.png"],
    async run() {
      await tearMask();
      await grain();
    },
  },
];

/* ── build ──────────────────────────────────────────────────────────── */

const mtime = (file) => stat(file).then((s) => s.mtimeMs, () => 0);

/* A task is stale when any file it is drawn from — this script included, so
   a change to the keying redraws everything — is newer than the oldest
   thing it makes, or when anything it makes is missing. */
async function isStale(task) {
  const sources = await Promise.all([...task.from.map((f) => path.join(SRC, f)), SELF].map(mtime));
  const outputs = await Promise.all(task.makes.map((f) => mtime(path.join(OUT, f))));
  return Math.min(...outputs) === 0 || Math.max(...sources) > Math.min(...outputs);
}

async function build({ force = false } = {}) {
  await mkdir(OUT, { recursive: true });
  const todo = force ? TASKS : (await Promise.all(TASKS.map(isStale))).reduce(
    (list, stale, i) => (stale ? [...list, TASKS[i]] : list),
    [],
  );
  if (!todo.length) return 0;
  for (const task of todo) {
    console.log(task.name);
    await task.run();
  }
  return todo.length;
}

/* ── watch ──────────────────────────────────────────────────────────── */

/* Held open beside `next dev` (see scripts/dev.mjs): drop a new drawing into
   public/miniatures and the plate it feeds is re-keyed within the second.
   The masthead plate is a static import in Folio.jsx, so the dev server sees
   the new file, re-hashes its URL, and the page swaps it without a reload.

   Rebuilds are queued rather than overlapped, and the second pass after a
   run picks up anything saved while it was working. */
async function watch() {
  const art = /\.(png|jpe?g|webp)$/i;
  let running = false;
  let again = false;
  let timer = null;

  const run = async () => {
    if (running) {
      again = true;
      return;
    }
    running = true;
    try {
      const n = await build();
      if (n) console.log("folio: up to date\n");
    } catch (error) {
      // a half-written file mid-copy is normal here; the next save fixes it
      console.error(`folio: ${error.message}\n`);
    }
    running = false;
    if (again) {
      again = false;
      await run();
    }
  };

  await run();
  console.log(`folio: watching ${path.relative(ROOT, SRC)}`);

  /* Windows reports a change under a watched folder as a path into it, so
     what this build itself writes comes back as an event. Those are dropped
     here rather than left to the staleness check, which would otherwise take
     a pass over every task each time the build finishes.

     A watch can also fail outright — a file locked mid-copy, a drive that
     blinks — and this runs beside the dev server (scripts/dev.mjs), which
     stops when it stops. So a broken watch is picked up again rather than
     thrown: dropping the server because a paint file was awkward would be a
     far worse trade than a second's gap in watching. */
  for (;;) {
    try {
      for await (const { filename } of watchDir(SRC)) {
        if (!filename || !art.test(filename)) continue;
        if (path.normalize(filename).split(path.sep)[0] === path.basename(OUT)) continue;
        clearTimeout(timer);
        timer = setTimeout(run, 400);
      }
    } catch (error) {
      console.error(`folio: watch dropped (${error.message}); picking it up again`);
    }
    await new Promise((wake) => setTimeout(wake, 1000));
  }
}

if (process.argv.includes("--watch")) {
  await watch();
} else {
  const n = await build({ force: process.argv.includes("--force") });
  if (!n) console.log("folio: everything already drawn (--force to redraw)");
}
