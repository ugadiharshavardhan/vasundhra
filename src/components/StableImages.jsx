"use client";

import { useEffect } from "react";

/* Images that stay put.
   ══════════════════════════════════════════════════════════════════════

   Zooming the browser changes the two things a responsive image is chosen
   by — the viewport's width in CSS pixels and the device pixel ratio — so
   the browser asks next/image's srcset again, and at most zoom steps it
   answers with a different file. The photograph is downloaded again and
   swapped in while the reader watches: 48 of them on the Gallery, the hero
   and section photographs everywhere else. The large painted backgrounds
   blink a second way: decoded asynchronously, they are left out of the
   frame while the browser decodes them again at the new scale.

   So, once an image has loaded:

   - It keeps the file it loaded. `src` is set to the file the browser chose
     (`currentSrc`), already in the cache, and `srcset` and `sizes` come off,
     so there is nothing to choose again at any zoom. Only a large change
     gives the srcset back, once: the image now wanting more than twice the
     pixels of the file it has, as when a small window goes full-screen, so
     it is never left soft.
   - A large one — a background, a hero, a section photograph — decodes
     synchronously, so the browser keeps painting it through a re-raster
     instead of dropping it for a frame.

   An <img> is touched only once React has hydrated it, because a changed
   attribute on markup React has not yet claimed is a hydration mismatch.
   After that React leaves these attributes alone unless its own props for
   them change, and when they do — a new photograph in the same place — the
   new file loads, and is pinned in its turn. */

const LARGE = 360 * 360; // drawn area, in CSS px², from which decoding is synchronous
const REGROW = 2; // how much sharper an image must need to be to fetch again

/* How many pixels wide the file really is. Not naturalWidth: while a srcset
   is in charge, the browser reports that corrected for the width it was
   chosen for — a 750px file drawn at 662 reads as 662 — which undercounts
   what the image already has and hands the srcset back when it need not.
   The optimiser names the width it served in the URL; that is the one to
   trust. (For a source smaller than that, it served less and could not
   serve more, so fetching again would gain nothing anyway.) */
function fileWidth(url, img) {
  try {
    const w = Number(new URL(url, window.location.href).searchParams.get("w"));
    if (w > 0) return w;
  } catch {
    /* not a URL the optimiser made */
  }
  return img.naturalWidth;
}

export function StableImages() {
  useEffect(() => {
    const pinned = new WeakMap(); // img → what it was given, and the width it kept

    const hydrated = (img) => Object.keys(img).some((key) => key.startsWith("__reactFiber$"));

    const settle = (img) => {
      if (!img.isConnected || !img.complete || !img.naturalWidth || !hydrated(img)) return;
      if (img.parentElement?.tagName === "PICTURE") return; // its <source>s choose, not it

      const rect = img.getBoundingClientRect();
      if (rect.width * rect.height >= LARGE && img.decoding !== "sync") img.decoding = "sync";

      const srcset = img.getAttribute("srcset");
      const chosen = img.currentSrc;
      if (!srcset || !chosen) return;

      pinned.set(img, {
        srcset,
        sizes: img.getAttribute("sizes"),
        width: fileWidth(chosen, img),
      });
      /* src first: the three changes are one selection, made after this
         task, so the browser settles on the file it already has. */
      img.setAttribute("src", chosen);
      img.removeAttribute("srcset");
      img.removeAttribute("sizes");
    };

    const settleAll = () => {
      for (const img of document.images) settle(img);
    };

    /* `load` does not bubble, so it is caught on the way down. A frame's
       wait lets currentSrc and the layout catch up with the new file. */
    const onLoad = (event) => {
      const img = event.target;
      if (img instanceof HTMLImageElement) requestAnimationFrame(() => settle(img));
    };

    /* On a large change only, hand an image its srcset back, so it can
       fetch a sharper file — and be pinned again once that has loaded. */
    let resizeTimer = 0;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const dpr = window.devicePixelRatio || 1;
        for (const img of document.images) {
          const kept = pinned.get(img);
          if (!kept) continue;
          const need = img.getBoundingClientRect().width * dpr;
          if (need <= kept.width * REGROW) continue;
          pinned.delete(img);
          if (kept.sizes) img.setAttribute("sizes", kept.sizes);
          img.setAttribute("srcset", kept.srcset);
        }
      }, 250);
    };

    document.addEventListener("load", onLoad, true);
    window.addEventListener("resize", onResize);

    /* Images already on the page, and again a little later for anything a
       Suspense boundary hydrated after this effect ran. */
    const first = requestAnimationFrame(settleAll);
    const later = [1500, 4000].map((ms) => setTimeout(settleAll, ms));

    return () => {
      document.removeEventListener("load", onLoad, true);
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(first);
      later.forEach(clearTimeout);
      clearTimeout(resizeTimer);
    };
  }, []);

  return null;
}
