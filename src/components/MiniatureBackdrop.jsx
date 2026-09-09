import Image from "next/image";

/* The painted page background for Jewellery and Wedding catalogue pages.
   ══════════════════════════════════════════════════════════════════════

   Uses the dedicated miniature folio plate (/miniatures/jewellerypagebg.png)
   which features intricate painted miniature borders and arches on an authentic
   warm parchment ground.

   Stretches across the full page background (`fill` with `object-fill`)
   without any masking or fog overlay, framing the catalogue page completely.
*/

export function PaintedPage() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 select-none overflow-hidden">
      <Image
        src="/miniatures/jewellerypagebg.png"
        alt=""
        fill
        sizes="100vw"
        priority
        className="pointer-events-none select-none object-fill"
      />
    </div>
  );
}

export { PaintedPage as PaintedMargins, PaintedPage as PaintedPanel };
