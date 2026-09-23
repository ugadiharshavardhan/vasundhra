"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import DriftWall from "@/components/DriftWall";
import { SkeletonWall } from "@/components/Skeleton";

/* The drifting wall of photographs, in the house's own colours.
   ══════════════════════════════════════════════════════════════════════

   The archive seen end-on: the photographs in columns sliding past each
   other in perspective, a tile lifting when the pointer finds it and its
   column stopping under it. DriftWall (from React Bits) does the motion;
   everything here is what makes it ours rather than the demo's.

   It lives in its own file because two places run it — the head of the
   Gallery route, where pressing a photograph opens it, and the gallery
   section of the landing page, where pressing one goes to the Gallery —
   and the wall a visitor meets on the home page should be the same wall
   they find when they arrive. Settings kept in two files drift apart at
   the first change to either.

   The caller owns the box: give it a height, and the wall fills it. */

/* The tiles rest a little sunk into the parchment, washed with it, and
   come up to full colour when lifted. */
const WALL_STYLE = {
  gap: 16,
  radius: 2,
  tilt: 16,
  turn: -14,
  perspective: 1200,
  depth: 120,
  speed: 30,
  variance: 0.45,
  parallax: 0.5,
  lift: 56,
  dim: 0.9,
  overlayColor: "#efe4d2",
  overlayOpacity: 0.22,
  tileColor: "#e8decb",
  shadowColor: "rgba(43, 39, 33, 0.5)",
  focusColor: "#9a6a3e",
};

/* The component's own mask fades it towards its top and its middle, which
   on its dark demo ground reads as depth; here it left a hard edge on the
   left, against the title, and at the foot. This one lets all four sides
   dissolve into the paper instead. */
const WALL_MASK =
  "linear-gradient(to right, transparent 0%, #000 16%, #000 92%, transparent 100%), linear-gradient(to bottom, transparent 0%, #000 14%, #000 80%, transparent 100%)";
const WALL_EDGES = { maskImage: WALL_MASK, WebkitMaskImage: WALL_MASK };

/* Tile size by screen: portrait, like the photographs, and smaller on a
   phone so three columns still show across it. */
const TILE_PHONE = { tileWidth: 124, tileHeight: 164 };
const TILE_WIDE = { tileWidth: 172, tileHeight: 228 };

const PHONE_QUERY = "(max-width: 639px)";
const subscribePhone = (onChange) => {
  const mq = window.matchMedia(PHONE_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};
const readPhone = () => window.matchMedia(PHONE_QUERY).matches;
const readPhoneOnServer = () => false;

export function usePhoneWidth() {
  return useSyncExternalStore(subscribePhone, readPhone, readPhoneOnServer);
}

/* `items` are DriftWall's: { image, title } and whatever the caller wants
   handed back to it.

   A tile is a button when there is somewhere for it to go. `onSelect` is
   that, for a caller that does something with the item itself — the
   Gallery opens the photograph. `href` is the simpler case: a section that
   is an invitation rather than the thing itself, where every tile leads to
   the same page. A wall given neither is a picture, not a control, and
   DriftWall leaves its tiles unfocusable. */
export function GalleryWall({ items, onSelect, href, label, className = "", style }) {
  const phone = usePhoneWidth();
  const router = useRouter();
  const ready = useFirstTilesDecoded(items);

  const goToHref = useCallback(() => {
    if (href) router.push(href);
  }, [href, router]);

  const select = onSelect ?? (href ? goToHref : undefined);

  /* The skeleton stands in the same box, under the wall, and the wall
     fades over it. Both are absolute so the caller's box governs the
     height and nothing moves when the swap happens. */
  return (
    <div className="relative h-full w-full">
      {!ready && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse motion-reduce:animate-none"
        >
          <SkeletonWall />
        </div>
      )}

      <div
        className={`absolute inset-0 transition-opacity duration-500 ease-out motion-reduce:transition-none ${
          ready ? "opacity-100" : "opacity-0"
        }`}
      >
        <DriftWall
          items={items}
          columns="auto"
          {...WALL_STYLE}
          {...(phone ? TILE_PHONE : TILE_WIDE)}
          onSelect={select}
          style={{ ...WALL_EDGES, ...style }}
          label={label}
          className={className}
        />
      </div>
    </div>
  );
}

/* Whether enough of the wall has arrived to start it drifting.
   ══════════════════════════════════════════════════════════════════════

   DriftWall mounts and moves whether or not its tiles have pixels in them,
   so without this the visitor watches a grid of empty boxes slide past and
   fill in one at a time. Waiting on the whole archive would be worse —
   thirty-five photographs before anything moves — so it waits on the first
   screenful and lets the rest arrive behind the motion.

   Each image is settled either way: a photograph that 404s must not hold
   the wall back for ever, and neither must a slow one, hence the cap. The
   browser cache makes the second visit to the page resolve these
   immediately. */
const FIRST_TILES = 8;
const WAIT_CAP_MS = 4000;

function useFirstTilesDecoded(items) {
  const [decoded, setDecoded] = useState(false);

  /* The identity of what is being waited on, not the array, which is a new
     one on every render of the caller. */
  const firstSources = items
    .slice(0, FIRST_TILES)
    .map((item) => item.image)
    .join("|");

  useEffect(() => {
    const sources = firstSources ? firstSources.split("|") : [];
    if (!sources.length) return undefined;

    let live = true;
    let outstanding = sources.length;
    const done = () => {
      if (live && --outstanding <= 0) setDecoded(true);
    };

    const loaders = sources.map((src) => {
      const img = new window.Image();
      img.onload = done;
      img.onerror = done;
      img.src = src;
      return img;
    });

    const cap = setTimeout(() => live && setDecoded(true), WAIT_CAP_MS);

    return () => {
      live = false;
      clearTimeout(cap);
      loaders.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
    };
  }, [firstSources]);

  /* A wall with no tiles has nothing to wait for. That is decided here
     rather than by setting state in the effect above, which would be a
     render spent to reach a conclusion already available during this one. */
  return !firstSources || decoded;
}
