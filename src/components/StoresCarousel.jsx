"use client";

import { useEffect, useRef, useState } from "react";
import { DirectionsLink } from "./DirectionsLink";

const AUTO_ROTATE_MS = 4000;

export function StoresCarousel({ branches }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartRef = useRef(0);
  const touchEndRef = useRef(0);

  const total = branches?.length || 0;

  const nextSlide = () => {
    setActiveIdx((prev) => (prev + 1) % total);
  };

  const prevSlide = () => {
    setActiveIdx((prev) => (prev - 1 + total) % total);
  };

  // Auto-move rotation
  useEffect(() => {
    if (paused || total <= 1) return undefined;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % total);
    }, AUTO_ROTATE_MS);
    return () => clearInterval(timer);
  }, [paused, total]);

  const handleTouchStart = (e) => {
    touchStartRef.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e) => {
    touchEndRef.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartRef.current || !touchEndRef.current) return;
    const distance = touchStartRef.current - touchEndRef.current;
    if (distance > 40) nextSlide();
    if (distance < -40) prevSlide();
    touchStartRef.current = 0;
    touchEndRef.current = 0;
  };

  if (!branches || branches.length === 0) return null;

  const branch = branches[activeIdx] || branches[0];
  const hours = Array.isArray(branch.hours)
    ? branch.hours
    : typeof branch.hours === "string"
    ? branch.hours.split("\n")
    : [];
  const address =
    typeof branch.address === "string" && branch.address
      ? branch.address
      : branch.lines?.join(", ");

  return (
    <div
      className="relative w-full max-w-sm mx-auto select-none px-2 py-4"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Store Card with smooth animation */}
      <div
        key={branch.id || branch.city}
        className="flex flex-col items-center text-center transition-all duration-500 animate-fadeIn"
      >
        <h3 className="font-title text-[1.6rem] font-medium uppercase leading-tight tracking-[0.14em] text-earth">
          {branch.city}
        </h3>

        <address className="mt-4 max-w-[32ch] text-[0.9rem] not-italic leading-[1.6] text-soft">
          {Array.isArray(branch.lines) && branch.lines.length > 0 ? (
            branch.lines.map((l, idx) => (
              <span key={idx} className="block">
                {l}
              </span>
            ))
          ) : (
            address
          )}
        </address>

        {hours.length > 0 && (
          <div className="mt-3 space-y-0.5 text-[0.88rem] leading-[1.55] text-soft">
            {hours.map((line, i) => (
              <p key={i} className="m-0">
                {line}
              </p>
            ))}
          </div>
        )}

        {branch.phone && (
          <p className="mt-3 font-mono text-[0.84rem] text-earth font-medium tracking-wide">
            <a
              href={`tel:${branch.phone.split("/")[0].trim().replace(/\s+/g, "")}`}
              className="hover:underline"
            >
              {branch.phone}
            </a>
          </p>
        )}

        <DirectionsLink
          branch={branch}
          className="mt-5 inline-block cursor-pointer border-b border-earth pb-0.5 text-xs font-medium uppercase tracking-[0.18em] text-earth transition-colors hover:border-bark hover:text-bark"
        >
          DIRECTIONS
        </DirectionsLink>
      </div>

      {/* Navigation Controls & Pagination Dots */}
      <div className="mt-8 flex items-center justify-center gap-6">
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous store"
          className="flex h-7 w-7 items-center justify-center rounded-full border border-earth/30 text-earth transition-colors hover:bg-earth hover:text-paper"
        >
          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* Dots */}
        <div className="flex items-center gap-2">
          {branches.map((b, idx) => (
            <button
              key={b.id || idx}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-label={`Go to ${b.city} salon`}
              className={`h-1.5 transition-all duration-300 rounded-full cursor-pointer ${
                idx === activeIdx ? "w-6 bg-earth" : "w-1.5 bg-earth/30 hover:bg-earth/60"
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next store"
          className="flex h-7 w-7 items-center justify-center rounded-full border border-earth/30 text-earth transition-colors hover:bg-earth hover:text-paper"
        >
          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}
