"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BRANCHES } from "@/data/branches";
import { DirectionsLink } from "./DirectionsLink";

const AUTO_PLAY_DELAY = 6500; // ms

/* The three salons, one at a time — the address on the left, the door on
   the right.
   ══════════════════════════════════════════════════════════════════════

   The section is deliberately not inside the site's 84rem measure: the
   photograph runs to the edge of the window on its own half, the way a shop
   front does, and the left half is a narrow centred column of text against
   bare paper. Boxing both halves inside a container put a margin between the
   photograph and the edge, and the whole thing read as a card.

   The city tabs are centred above the address and the chosen one is filled.
   It was a hairline sliding under three left-aligned words before, which at
   phone width sat under a row that had already wrapped and read as a rule
   rather than as the state of a tab.

   One component serves both the home page and Experience — see Stores.jsx —
   so the two can never drift into describing the same three doors
   differently. */
export function Branches({
  id = "stores",
  heading = "Where to find us",
  intro = null,
  branches: propBranches,
  showMiniatures = false,
}) {
  const branchList = propBranches && propBranches.length > 0 ? propBranches : BRANCHES;
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartRef = useRef(0);
  const touchEndRef = useRef(0);

  const nextSlide = () => setActiveIdx((prev) => (prev + 1) % branchList.length);
  const prevSlide = () =>
    setActiveIdx((prev) => (prev - 1 + branchList.length) % branchList.length);

  /* Reading an address is not something to do against a clock, so the cycle
     stops while a pointer is over the section or a control has focus. */
  useEffect(() => {
    if (paused) return undefined;
    const timer = setInterval(nextSlide, AUTO_PLAY_DELAY);
    return () => clearInterval(timer);
  }, [paused, branchList.length]);

  const handleTouchStart = (e) => {
    touchStartRef.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e) => {
    touchEndRef.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartRef.current || !touchEndRef.current) return;
    const distance = touchStartRef.current - touchEndRef.current;
    if (distance > 45) nextSlide();
    if (distance < -45) prevSlide();
    touchStartRef.current = 0;
    touchEndRef.current = 0;
  };

  const branch = branchList[activeIdx] || branchList[0];
  const branchLines = Array.isArray(branch?.lines)
    ? branch.lines
    : typeof branch?.address === "string"
    ? branch.address.split("\n")
    : [];
  const branchHours = Array.isArray(branch?.hours)
    ? branch.hours
    : typeof branch?.hours === "string"
    ? [branch.hours]
    : null;

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="relative scroll-mt-[var(--header-h)] overflow-hidden border-t border-hairline bg-paper"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {showMiniatures && (
        <>
          {/* Left miniature lady with parrot */}
          <div className="pointer-events-none absolute left-0 bottom-24 hidden 2xl:block w-36 opacity-75 z-10">
            <Image
              src="/miniatures/lady-parrot.webp"
              alt=""
              width={160}
              height={320}
              className="object-contain"
            />
          </div>

          {/* Right miniature horse rider */}
          <div className="pointer-events-none absolute right-2 top-8 hidden 2xl:block w-48 opacity-80 z-10">
            <Image
              src="/miniatures/horse-rider.webp"
              alt=""
              width={220}
              height={180}
              className="object-contain"
            />
          </div>
        </>
      )}

      <div className="relative grid grid-cols-1 lg:grid-cols-2 lg:items-stretch z-10">
        {/* ── the address (below image on mobile, left on desktop) ── */}
        <div className="order-2 lg:order-1 flex flex-col justify-center px-4 py-9 sm:px-8 sm:py-12 lg:px-10 lg:py-16">
          <div className="mx-auto w-full max-w-[34rem] text-center">
            <h2 id={`${id}-heading`} className="text-section leading-[1.1]">
              {heading}
            </h2>

            {intro && (
              <p className="prose-line mx-auto mt-3 sm:mt-4 max-w-[46ch] text-soft">
                {intro}
              </p>
            )}

            {/* The three cities, single line with decreased sizes */}
            <nav aria-label="Choose a salon" className="mt-5 sm:mt-7">
              <ul className="flex flex-nowrap items-stretch justify-center gap-1.5 sm:gap-2.5">
                {branchList.map((item, idx) => {
                  const current = idx === activeIdx;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => setActiveIdx(idx)}
                        aria-current={current ? "true" : undefined}
                        className={`block h-full border px-2.5 py-1.5 text-center transition-colors duration-200 sm:px-4 sm:py-2 ${
                          current
                            ? "border-earth bg-earth text-paper"
                            : "border-hairline text-soft hover:border-earth/50 hover:text-ink"
                        }`}
                      >
                        <span className="block text-xs leading-none tracking-tight sm:text-sm whitespace-nowrap">
                          {item.city}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div key={branch.id} className="animate-fadeIn">
              {branch.kind && (
                <p className="stamp mt-6 sm:mt-8 text-faint">{branch.kind}</p>
              )}

              <address className="prose-line mt-3 sm:mt-4 text-[0.95rem] not-italic text-soft">
                {branchLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>

              {branchHours && (
                <div className="mt-3 text-[0.9rem] text-soft">
                  {branchHours.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-6 sm:mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 sm:gap-x-10">
                <DirectionsLink branch={branch} className="rule-link script" />
                <Link
                  href={`/private-viewing?branch=${branch.id}`}
                  className="rule-link script"
                >
                  Book a viewing in {branch.city}
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* ── the door (above address on mobile, right on desktop) ── */}
        <div
          className="order-1 lg:order-2 relative min-h-[17rem] w-full bg-tan sm:min-h-[22rem] lg:min-h-[32rem]"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <Image
            key={branch.id}
            src={branch.image}
            alt={branch.alt}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="animate-fadeIn object-cover"
            priority
            unoptimized={Boolean(branch?.image && branch.image.startsWith("http"))}
          />

          <div className="absolute bottom-0 left-0 flex">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous salon"
              className="flex h-11 w-11 items-center justify-center bg-paper/85 text-soft backdrop-blur-sm transition-colors hover:text-ink"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.25}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next salon"
              className="flex h-11 w-11 items-center justify-center border-l border-hairline bg-paper/85 text-soft backdrop-blur-sm transition-colors hover:text-ink"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.25}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* ── Mughal Meenakari Floral Garland Running Border ── */}
      {showMiniatures && (
        <div className="relative w-full overflow-hidden border-t border-hairline/80 bg-paper">
          <div className="relative h-12 sm:h-16 md:h-20 w-full opacity-95">
            <Image
              src="/miniatures/garland-border.webp"
              alt=""
              fill
              sizes="100vw"
              className="object-cover object-center"
            />
          </div>
        </div>
      )}
    </section>
  );
}
