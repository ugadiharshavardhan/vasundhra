import Image from "next/image";

const DEFAULT_PLATE = "/miniatures/jewellerypagebg.png";

/* The painted page background for Jewellery and Wedding.
   ══════════════════════════════════════════════════════════════════════

   The miniature folio plate (/miniatures/jewellerypagebg.png) — painted
   borders, figures at the margins, an arch at the head — on an authentic
   warm parchment ground. `src` takes another plate if a page wants one,
   with its pixel `width` and `height`. Statically imported to guarantee
   instant cache invalidation when the image is updated in the public folder.

   From lg the plate is laid over the whole page (`fill` with `object-fill`).
   That keeps its shape because every page using it sets a minimum height on
   its <main> of the plate's own proportion — `min-h-[calc(100vw*H/W)]` —
   and at a desktop width the content is about that tall anyway.

   Below lg it is not. A phone is narrow and the page is long — the book,
   the categories and the index stacked one under another. There the plate is
   never scaled out of proportion: it is drawn at the width of the screen and its
   own height twice, once at the head of the page fading out downwards and
   once at the foot fading in, so the arch and the figures crown the page,
   the hills and the border close it, and the parchment between them is the
   plate's own ground colour.

   Zooming the browser moves the page across lg, which swaps one of those
   arrangements for the other. So all three copies are fetched up front —
   the foot too, which would otherwise wait, lazily, until it was first
   shown — and all three decode synchronously: the browser keeps painting
   the plate through the swap and through each re-raster at a new scale,
   instead of showing bare parchment until a decode finishes. */

const HEAD_MASK =
  "linear-gradient(to bottom, #000 0%, #000 55%, rgba(0,0,0,.45) 68%, transparent 82%)";
const FOOT_MASK =
  "linear-gradient(to top, #000 0%, #000 55%, rgba(0,0,0,.45) 68%, transparent 82%)";

export function PaintedPage({
  src = DEFAULT_PLATE,
  width = 967,
  height = 1627,
  ground = "#efe4d2",
  priority = true,
}) {
  const plateSrc = src || DEFAULT_PLATE;
  const plateWidth = typeof plateSrc === "object" && plateSrc.width ? plateSrc.width : width;
  const plateHeight = typeof plateSrc === "object" && plateSrc.height ? plateSrc.height : height;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 select-none overflow-hidden"
      style={{ backgroundColor: ground }}
    >
      {/* lg and up: the whole plate over the whole page */}
      <Image
        src={plateSrc}
        alt=""
        fill
        sizes="100vw"
        priority={priority}
        unoptimized
        decoding="sync"
        className="pointer-events-none hidden select-none object-fill lg:block"
      />

      {/* below lg: the head of the plate, at its own proportion */}
      <Image
        src={plateSrc}
        alt=""
        width={plateWidth}
        height={plateHeight}
        sizes="100vw"
        priority={priority}
        unoptimized
        decoding="sync"
        className="pointer-events-none absolute inset-x-0 top-0 h-auto w-full select-none lg:hidden"
        style={{ maskImage: HEAD_MASK, WebkitMaskImage: HEAD_MASK }}
      />

      {/* ...and its foot, the same plate anchored to the bottom of the page */}
      <Image
        src={plateSrc}
        alt=""
        width={plateWidth}
        height={plateHeight}
        sizes="100vw"
        unoptimized
        loading="eager"
        decoding="sync"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-auto w-full select-none lg:hidden"
        style={{ maskImage: FOOT_MASK, WebkitMaskImage: FOOT_MASK }}
      />
    </div>
  );
}

export { PaintedPage as PaintedMargins, PaintedPage as PaintedPanel };
