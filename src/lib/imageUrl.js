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
       widths from the default deviceSizes are asked for here (1080, 1920).
     • `q` must be in images.qualities, which defaults to [75] in Next 16.

   `canOptimize` mirrors remotePatterns in next.config.mjs. A URL on any
   other host is returned untouched rather than sent to the optimiser to be
   refused — a photograph that loads slowly is better than one that does
   not load. Keep the two lists in step. */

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

export function optimizedSrc(src, width) {
  if (!canOptimize(src)) return src;
  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75`;
}
