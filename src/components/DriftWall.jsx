"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Image from "next/image";

import { canOptimize } from "@/lib/imageUrl";

import "./DriftWall.css";

/* DriftWall, from React Bits (reactbits.dev), JavaScript + CSS variant.
   ══════════════════════════════════════════════════════════════════════

   A wall of tiles in perspective, its columns drifting past each other at
   different speeds; a hovered tile lifts toward the viewer and its column
   stops under the pointer. Adapted for this site:

   - Pictures go through next/image, so a tile about 200px wide is served a
     copy about that size rather than the 760px archive thumbnail.
   - `onSelect(item)` makes each tile a button that hands its item back (the
     gallery opens its lightbox with it). Without it, an item with `href` is
     a link and one without is inert, as in the original.
   - Only the first copy of each column's run is in the tab order and the
     accessibility tree; the copies stacked under it to make the loop are
     scenery.
   - `columns="auto"` fills the container: as many columns as its width
     needs at the wall's own scale, plus two for the turn at the edges.
   - A hovered or focused tile shows its title.
   - The colours the original hard-coded (tile ground, shadow, focus ring,
     overlay strength) are CSS variables, set from props.
   - The frame loop does nothing while the wall is off screen.
   - Every column stays covered for the whole of its loop, however few
     items it is given (see columnItems and columnMeta). */

const DEFAULT_ITEMS = Array.from({ length: 15 }, (_, i) => {
  const ids = [1015, 1025, 1039, 1043, 1044, 1050, 1062, 1069, 1074, 1080, 1084, 106, 110, 133, 164];
  return {
    image: `https://picsum.photos/id/${ids[i % ids.length]}/600/400`,
    title: `Tile ${i + 1}`,
    href: undefined,
  };
});

/* The plane is drawn at this scale (see applyPlaneTransform), which the
   automatic column count has to allow for. */
const PLANE_SCALE = 1.18;

/* How tall the plane is, as a multiple of the wall's height: the stretch
   of every column that has to be covered by tiles at all times. It is
   more than the wall itself because the tilt and the pointer's parallax
   swing the plane's edges into view. */
const COVER = 1.6;

/* A column that runs out of photographs repeats the set rather than one
   picture, so a short set (a single category) still fills the wall. */
const MIN_PER_COLUMN = 3;

/* Reduced motion, read as an external store: the server and the first
   paint assume motion, and the wall stands still as soon as the query says
   so, or whenever it changes. */
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (onChange) => {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};
const readReduced = () => window.matchMedia(REDUCED_QUERY).matches;
const readReducedOnServer = () => false;

const columnFactor = (index, variance) => {
  const pseudo = ((index * 0.6180339887 + 0.35) % 1) * 2 - 1;
  return 1 + variance * pseudo;
};

const DriftWall = ({
  items = DEFAULT_ITEMS,
  columns = 5,
  tileWidth = 200,
  tileHeight = 132,
  gap = 18,
  radius = 14,
  tilt = 16,
  turn = -14,
  roll = 0,
  perspective = 1200,
  depth = 120,
  speed = 42,
  direction = "up",
  variance = 0.45,
  parallax = 0.6,
  pauseOnHover = false,
  lift = 64,
  fade = 0.6,
  dim = 0.55,
  grayscale = false,
  overlayColor = "#060010",
  overlayOpacity = 0.42,
  tileColor = "#0b0b12",
  shadowColor = "rgba(0, 0, 0, 0.7)",
  focusColor = "rgba(255, 255, 255, 0.9)",
  showTitles = true,
  onSelect,
  label = "Drifting wall of tiles",
  className = "",
  style,
}) => {
  const containerRef = useRef(null);
  const planeRef = useRef(null);
  const trackRefs = useRef([]);
  const rafRef = useRef(null);

  const offsetsRef = useRef([]);
  const velocitiesRef = useRef([]);
  const hoveredColRef = useRef(-1);
  const wallHoveredRef = useRef(false);
  const visibleRef = useRef(true);
  const pointerRef = useRef({ x: 0, y: 0 });
  const pointerDampedRef = useRef({ x: 0, y: 0 });
  const lastTsRef = useRef(null);

  const [containerSize, setContainerSize] = useState({ width: 0, height: 600 });
  const [activeId, setActiveId] = useState(null);
  const activeIdRef = useRef(null);
  const reduced = useSyncExternalStore(subscribeReduced, readReduced, readReducedOnServer);

  const columnCount = useMemo(() => {
    if (columns !== "auto") return Math.max(1, columns);
    if (!containerSize.width) return 5;
    const unit = (tileWidth + gap) * PLANE_SCALE;
    return Math.max(2, Math.ceil(containerSize.width / unit) + 2);
  }, [columns, containerSize.width, tileWidth, gap]);

  /* Dealt round the columns like cards. When there are too few to give
     every column MIN_PER_COLUMN, the set is dealt again, so neighbouring
     columns show the same photographs in a different order. Only the
     first appearance of each item is an `echo: false` tile. */
  const columnItems = useMemo(() => {
    if (!items.length) return [];
    const cols = Array.from({ length: columnCount }, () => []);
    const dealt = Math.max(items.length, columnCount * MIN_PER_COLUMN);
    for (let i = 0; i < dealt; i++) {
      cols[i % columnCount].push({ item: items[i % items.length], echo: i >= items.length });
    }
    return cols;
  }, [items, columnCount]);

  /* Each track is translated up by an offset anywhere in [0, copyHeight),
     so its lowest copy always has to reach past the foot of the plane:
     `copies` is enough to cover the plane's whole height after one copy
     has scrolled off the top. Counting against the plane, and not the
     tallest track, is what keeps a column from ending mid-wall. */
  const span = containerSize.height * COVER;

  const columnMeta = useMemo(() => {
    const unit = tileHeight + gap;
    return columnItems.map((col) => {
      const copyHeight = Math.max(unit, col.length * unit);
      const copies = Math.max(2, Math.ceil(span / copyHeight) + 1);
      return { copyHeight, copies };
    });
  }, [columnItems, tileHeight, gap, span]);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([entry]) => {
      setContainerSize({
        width: entry.contentRect.width,
        height: entry.contentRect.height || 600,
      });
    });
    ro.observe(el);
    const io = new IntersectionObserver(([entry]) => {
      visibleRef.current = entry.isIntersecting;
    });
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const baseVelocities = useMemo(() => {
    const dirSign = direction === "up" ? 1 : -1;
    return columnItems.map((_, c) => {
      const altSign = c % 2 === 0 ? 1 : -1;
      return speed * columnFactor(c, variance) * dirSign * altSign;
    });
  }, [columnItems, speed, direction, variance]);

  useEffect(() => {
    offsetsRef.current = columnMeta.map((meta, c) => meta.copyHeight * ((c * 0.37) % 1));
    velocitiesRef.current = columnItems.map(() => 0);
  }, [columnMeta, columnItems]);

  const applyPlaneTransform = useCallback(
    (px, py) => {
      const plane = planeRef.current;
      if (!plane) return;
      plane.style.transform =
        `translate(-50%, -50%) scale(${PLANE_SCALE}) ` +
        `rotateX(${tilt + py}deg) rotateY(${turn + px}deg) rotateZ(${roll}deg) ` +
        `translateZ(${-depth}px)`;
    },
    [tilt, turn, roll, depth]
  );

  useEffect(() => {
    const animate = (ts) => {
      rafRef.current = requestAnimationFrame(animate);

      if (!visibleRef.current) {
        lastTsRef.current = ts;
        return;
      }

      if (lastTsRef.current === null) lastTsRef.current = ts;
      const dt = Math.min(0.05, Math.max(0, ts - lastTsRef.current) / 1000);
      lastTsRef.current = ts;

      const maxTilt = parallax * 8;
      const targetX = pointerRef.current.x * maxTilt;
      const targetY = -pointerRef.current.y * maxTilt;
      const damp = 1 - Math.exp(-dt / 0.12);
      pointerDampedRef.current.x += (targetX - pointerDampedRef.current.x) * damp;
      pointerDampedRef.current.y += (targetY - pointerDampedRef.current.y) * damp;
      applyPlaneTransform(pointerDampedRef.current.x, pointerDampedRef.current.y);

      for (let c = 0; c < columnMeta.length; c++) {
        const meta = columnMeta[c];
        const el = trackRefs.current[c];
        if (!meta || !el) continue;

        if (!reduced) {
          const paused = wallHoveredRef.current && pauseOnHover;
          const factor = paused || hoveredColRef.current === c ? 0 : 1;
          const target = baseVelocities[c] * factor;

          const ease = 1 - Math.exp(-dt / (target === 0 ? 0.16 : 0.28));
          velocitiesRef.current[c] += (target - velocitiesRef.current[c]) * ease;
          let next = (offsetsRef.current[c] ?? 0) + velocitiesRef.current[c] * dt;
          next = ((next % meta.copyHeight) + meta.copyHeight) % meta.copyHeight;
          offsetsRef.current[c] = next;
        }

        el.style.transform = `translate3d(0, ${-(offsetsRef.current[c] ?? 0)}px, 0)`;
      }
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastTsRef.current = null;
    };
  }, [baseVelocities, columnMeta, pauseOnHover, parallax, reduced, applyPlaneTransform]);

  const activate = useCallback((id, index) => {
    activeIdRef.current = id;
    hoveredColRef.current = index;
    setActiveId(id);
  }, []);
  const release = useCallback(() => {
    activeIdRef.current = null;
    hoveredColRef.current = -1;
    setActiveId(null);
  }, []);

  const handlePointerMove = useCallback(
    (e) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      if (parallax > 0 && !reduced) {
        pointerRef.current = {
          x: (e.clientX - rect.left) / rect.width - 0.5,
          y: (e.clientY - rect.top) / rect.height - 0.5,
        };
      }
      const hit = document.elementFromPoint(e.clientX, e.clientY);
      const tile = hit && hit.closest ? hit.closest("[data-tile-id]") : null;
      if (!tile) return;
      const id = tile.dataset.tileId;
      if (id === activeIdRef.current) return;
      activeIdRef.current = id;
      hoveredColRef.current = Number(tile.dataset.col);
      setActiveId(id);
    },
    [parallax, reduced]
  );

  const handlePointerLeaveWall = useCallback(() => {
    wallHoveredRef.current = false;
    pointerRef.current = { x: 0, y: 0 };
    release();
  }, [release]);

  const cssVars = useMemo(
    () => ({
      "--dw-tile-w": `${tileWidth}px`,
      "--dw-tile-h": `${tileHeight}px`,
      "--dw-gap": `${gap}px`,
      "--dw-radius": `${radius}px`,
      "--dw-perspective": `${perspective}px`,
      "--dw-lift": `${lift}px`,
      "--dw-dim": dim,
      "--dw-gray": grayscale ? 1 : 0,
      "--dw-overlay": overlayColor,
      "--dw-overlay-opacity": overlayOpacity,
      "--dw-tile-bg": tileColor,
      "--dw-shadow": shadowColor,
      "--dw-focus": focusColor,
      "--dw-edge": `${Math.max(0, (1 - fade) * 100)}%`,
      "--dw-span": `${span}px`,
      ...style,
    }),
    [
      span,
      tileWidth,
      tileHeight,
      gap,
      radius,
      perspective,
      lift,
      dim,
      grayscale,
      overlayColor,
      overlayOpacity,
      tileColor,
      shadowColor,
      focusColor,
      fade,
      style,
    ]
  );

  /* A tile about the wall's own width, lifted and at a device pixel ratio of
     two, is the largest the picture is ever drawn. */
  const imageSizes = `${Math.round(tileWidth * PLANE_SCALE)}px`;

  const renderTile = (item, id, colIndex, isEcho, eager) => {
    const title = item.title ?? "";
    const inner = (
      <span className="drift-wall__inner">
        <Image
          src={item.image}
          alt={isEcho ? "" : title}
          fill
          sizes={imageSizes}
          loading={eager ? "eager" : "lazy"}
          draggable={false}
          unoptimized={!canOptimize(item.image)}
        />
        <span className="drift-wall__overlay" aria-hidden="true" />
        {showTitles && title && (
          <span className="drift-wall__caption" aria-hidden="true">
            {title}
          </span>
        )}
      </span>
    );
    const commonProps = {
      className: `drift-wall__tile${activeId === id ? " is-active" : ""}`,
      "data-tile-id": id,
      "data-col": colIndex,
      onFocus: () => activate(id, colIndex),
      onBlur: release,
      ...(isEcho ? { "aria-hidden": true, tabIndex: -1 } : null),
    };

    if (onSelect) {
      return (
        <button
          key={id}
          type="button"
          onClick={() => onSelect(item)}
          aria-label={isEcho ? undefined : title || "Open"}
          {...commonProps}
        >
          {inner}
        </button>
      );
    }
    if (item.href) {
      return (
        <a key={id} href={item.href} target="_blank" rel="noreferrer noopener" {...commonProps}>
          {inner}
        </a>
      );
    }
    return (
      <div
        key={id}
        role={isEcho ? undefined : "img"}
        aria-label={isEcho ? undefined : title || "tile"}
        {...(isEcho ? null : { tabIndex: 0 })}
        {...commonProps}
      >
        {inner}
      </div>
    );
  };

  const rootClass = ["drift-wall", reduced ? "drift-wall--reduced" : "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={containerRef}
      className={rootClass}
      style={cssVars}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => {
        wallHoveredRef.current = true;
      }}
      onPointerLeave={handlePointerLeaveWall}
      role="group"
      aria-label={label}
    >
      <div ref={planeRef} className="drift-wall__plane">
        {columnItems.map((col, c) => {
          const meta = columnMeta[c];
          const copies = Array.from({ length: meta.copies });
          return (
            <div className="drift-wall__col" key={`col-${c}`}>
              <div className="drift-wall__track" ref={(el) => (trackRefs.current[c] = el)}>
                {copies.map((_, copyIndex) =>
                  col.map(({ item, echo }, itemIndex) =>
                    renderTile(
                      item,
                      `${c}-${copyIndex}-${itemIndex}`,
                      c,
                      copyIndex > 0 || echo,
                      copyIndex === 0 && itemIndex < 3
                    )
                  )
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DriftWall;
