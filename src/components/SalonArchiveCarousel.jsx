"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { canOptimize } from "@/lib/imageUrl";

const NARROW = "(max-width: 639px)";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function useMediaQuery(query) {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", notify);
      return () => media.removeEventListener("change", notify);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}

export function SalonArchiveCarousel({ items }) {
  const narrow = useMediaQuery(NARROW);
  const reducedMotion = useMediaQuery(REDUCED_MOTION);
  const perPage = Math.min(narrow ? 2 : 3, items.length);
  const pageCount = Math.ceil(items.length / perPage);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const carouselRef = useRef(null);
  const page = index % pageCount;
  const start = Math.min(page * perPage, items.length - perPage);
  const visible = items.slice(start, start + perPage);

  useEffect(() => {
    if (!carouselRef.current || typeof IntersectionObserver !== "function") return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(carouselRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (pageCount < 2 || paused || hovered || reducedMotion || !inView) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex((current) => (current + 1) % pageCount);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [pageCount, paused, hovered, reducedMotion, inView]);

  function go(step) {
    setPaused(true);
    setIndex((current) => (current % pageCount + step + pageCount) % pageCount);
  }

  return (
    <div
      ref={carouselRef}
      role="group"
      aria-label="Salon archive photographs"
      className="min-w-0"
      onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <div
        key={`${perPage}-${page}`}
        className="salon-archive-row grid gap-2 sm:gap-3"
        style={{ gridTemplateColumns: `repeat(${perPage}, minmax(0, 1fr))` }}
        data-photo-count={perPage}
      >
        {visible.map(({ image, alt, code }, order) => (
          <div key={code} style={{ "--archive-order": order }} className="archive-photo jewel-light relative aspect-[3/4] overflow-hidden border border-gold/30 bg-leaf/55">
            <Image
              src={image}
              alt={alt}
              fill
              unoptimized={!canOptimize(image)}
              sizes="(min-width: 1024px) 18vw, (min-width: 640px) 30vw, 47vw"
              className="archive-campaign-image object-contain"
            />
          </div>
        ))}
      </div>
      {pageCount > 1 && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3">
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => go(-1)} className="salon-text-link px-2 text-earth" aria-label="Previous archive photos">←</button>
            <span className="text-sm tabular-nums text-ink/70" aria-live={paused || reducedMotion ? "polite" : "off"}>
              {page + 1} / {pageCount}
            </span>
            <button type="button" onClick={() => go(1)} className="salon-text-link px-2 text-earth" aria-label="Next archive photos">→</button>
          </div>
          {!reducedMotion && (
            <button type="button" onClick={() => setPaused((value) => !value)} className="salon-text-link text-earth">
              {paused ? "Play slideshow" : "Pause slideshow"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
