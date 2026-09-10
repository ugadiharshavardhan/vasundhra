"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { ZOOM_WIDTH, optimizedSrc } from "@/lib/imageUrl";

/* Product-view zoom, the way a catalogue does it.

   On a pointer device the photograph carries a lens: move over the picture and
   the region under the lens is shown at MAGNIFY in a panel beside it, so the
   piece is inspected without the picture itself moving or growing. That is the
   whole trick of it — the thing you are pointing at stays where you put your
   finger.

   The panel is drawn as a plain background-image rather than a second <Image>:
   at 2.6x a 1600px file is being painted 4160px wide, and next/image would
   have to be asked for a size no layout on the page actually uses. It is
   still asked of the optimiser, at 1920, rather than read as the original:
   some originals are 2 MB PNGs, and the panel used to fetch one the first
   time a pointer crossed the photograph.

   Touch has no hover, and a lens that follows a finger is hidden under it, so
   coarse pointers get the picture and no lens at all. */
const MAGNIFY = 2.6;

export function PlateZoom({ src, alt }) {
  const frameRef = useRef(null);
  const [lens, setLens] = useState(null); // { x, y } as 0–1 of the frame

  const track = useCallback((event) => {
    const frame = frameRef.current;
    if (!frame) return;
    const box = frame.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) {
      setLens(null);
      return;
    }
    setLens({ x, y });
  }, []);

  /* The lens is a window on to the magnified copy, so its size is the frame
     divided by the magnification: what it covers is exactly what the panel
     shows. */
  const lensSize = `${100 / MAGNIFY}%`;
  const magnified = optimizedSrc(src, ZOOM_WIDTH);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-8">
      <div
        ref={frameRef}
        onPointerMove={(event) => {
          if (event.pointerType === "touch") return;
          track(event);
        }}
        onPointerLeave={() => setLens(null)}
        className="relative aspect-[4/5] w-full overflow-hidden bg-tan"
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 44vw, 92vw"
          className="object-cover"
          priority
        />

        {lens && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute border border-paper/70 bg-paper/20 shadow-[0_0_0_1px_rgba(43,39,33,0.35)]"
            style={{
              width: lensSize,
              height: lensSize,
              left: `${lens.x * 100}%`,
              top: `${lens.y * 100}%`,
              transform: "translate(-50%, -50%)",
            }}
          />
        )}

        <p className="script pointer-events-none absolute bottom-0 left-0 right-0 bg-paper/90 px-4 py-2 text-center text-soft lg:hidden">
          {alt}
        </p>
      </div>

      {/* The magnified copy. It holds the layout at all times so the dialog
          does not jump the moment a pointer crosses the picture. */}
      <div className="relative hidden aspect-[4/5] w-full overflow-hidden bg-tan lg:block">
        {lens ? (
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              backgroundImage: `url("${magnified}")`,
              backgroundRepeat: "no-repeat",
              backgroundSize: `${MAGNIFY * 100}% ${MAGNIFY * 100}%`,
              backgroundPosition: `${lens.x * 100}% ${lens.y * 100}%`,
            }}
          />
        ) : (
          <div className="flex h-full items-center justify-center px-8">
            <p className="script max-w-[26ch] text-center text-faint">
              Move across the photograph to look closer
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
