/* Photographs through the image optimiser, for the places <Image> cannot go.
   ══════════════════════════════════════════════════════════════════════

   The catalogue's photographs live in Supabase storage as whatever the
   dashboard was given — several of them are 2 MB PNGs straight out of an
   image generator, served with `Cache-Control: no-cache`. next/image turns
   those into a WebP of the size actually drawn, but two readers of the
   catalogue never pass through next/image: the book, which is a standalone
   document in an iframe and builds its own <img> elements, and the zoom
   panel in the plate dialog, which paints the photograph as a CSS
   background. Both used to fetch the original.

   `optimizedSrc` hands them the optimiser's own URL instead. Two rules it
   has to respect, both enforced by /_next/image with a 400:

     • `w` must be one of images.deviceSizes or images.imageSizes. Only
       widths from the default deviceSizes are asked for here (828, 1080,
       1920).
     • `q` must be in images.qualities, which defaults to [75] in Next 16.

   `canOptimize` mirrors remotePatterns in next.config.mjs. A URL on any
   other host is returned untouched rather than sent to the optimiser to be
   refused — a photograph that loads slowly is better than one that does
   not load. Keep the two lists in step.

   It is also the right test for <Image unoptimized>, and the reason to
   reach for it is worth writing down. Several components used to ask
   `src.startsWith("http")` there, which reads as "remote, so we cannot
   optimise it" and was true before remotePatterns was configured. It has
   not been true for a long time: supabase.co is in that list, and a
   catalogue photograph is exactly the thing that most needs resizing —
   the dashboard takes whatever it is given, and the store photograph on
   the home page was a 2.2MB PNG served whole to fill half a screen. The
   old test turned the optimiser off on the only images it mattered for.
   `unoptimized={!canOptimize(src)}` asks the question that was meant. */

const REMOTE_HOSTS = [
  (host) => host.endsWith(".supabase.co"),
  (host) => host === "encrypted-tbn0.gstatic.com",
  (host) => host.endsWith(".googleusercontent.com"),
  (host) => host === "images.unsplash.com",
];

export function canOptimize(src) {
  if (typeof src !== "string" || !src) return false;
  if (src.startsWith("/")) return !src.startsWith("//") && !src.includes("?");

  try {
    const { protocol, hostname } = new URL(src);
    return protocol === "https:" && REMOTE_HOSTS.some((allowed) => allowed(hostname));
  } catch {
    return false;
  }
}

/* The leaf of the book is at most ~280 CSS px wide, read at up to 2x and
   under a 2.3x glass: 1080 covers that with room. 1920 is for the zoom
   panel, which paints the photograph at 2.6x the dialog's own frame. */
export const LEAF_WIDTH = 1080;
export const ZOOM_WIDTH = 1920;

/* The milestones carousel draws its cards at 360x480 CSS px and never
   larger, so 828 covers them at 2x with a little to spare. It is a plain
   <img> because the carousel transforms and measures the element itself
   (components/DepthCarousel.jsx), which is why it needs this rather than
   <Image>: without it the cards fetched whatever the archive held, and one
   of the milestone photographs is a 4.7MB master. */
export const CARD_WIDTH = 828;

export function optimizedSrc(src, width) {
  if (!canOptimize(src)) return src;
  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75`;
}
