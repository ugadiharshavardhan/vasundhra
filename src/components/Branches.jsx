"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BRANCHES } from "@/data/branches";
import { canOptimize } from "@/lib/imageUrl";
import { DirectionsLink } from "./DirectionsLink";

const AUTO_PLAY_DELAY = 7000; // ms

/* The store branches section:
   - Desktop: 50/50 split layout. Left half is paper with centered "Our Store"
     information (box city selector, title, address, hours, and underlined DIRECTIONS link in brand earth color).
     Right half is the full-bleed exterior photograph.
   - Mobile: Vertical stacked layout:
     1. Top: Box city selector + "Our Store" heading in brand earth color.
     2. Middle: Full-width branch exterior image with smooth cross-fade transitions.
     3. Below: Store address, hours, and direct DIRECTIONS link.
   - `backdrop`: laid under the section in place of its own paper, for a page
     that paints its sections onto one sheet (the home page's folio). With
     one, the section is transparent and clips only sideways, so the sheet's
     wash and painting can run across its edges. */
export function Branches({
  id = "our-store",
  heading = "Our Store",
  intro = null,
  branches: propBranches,
  showMiniatures = false,
  hideBooking = true,
  backdrop = null,
}) {
  const paper = backdrop ? "" : "bg-paper";
  const branchList = propBranches && propBranches.length > 0 ? propBranches : BRANCHES;
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartRef = useRef(0);
  const touchEndRef = useRef(0);

  const nextSlide = () => setActiveIdx((prev) => (prev + 1) % branchList.length);
  const prevSlide = () =>
    setActiveIdx((prev) => (prev - 1 + branchList.length) % branchList.length);

  /* Auto-rotation pauses on user interaction / hover */
  useEffect(() => {
    if (paused || branchList.length <= 1) return undefined;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % branchList.length);
    }, AUTO_PLAY_DELAY);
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

  /* Helper to render the box-shaped city selector */
  const renderCityTabs = (extraClass = "") => {
    if (branchList.length <= 1) return null;
    return (
      <nav aria-label="Select store branch" className={extraClass}>
        <ul className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2.5">
          {branchList.map((item, idx) => {
            const current = idx === activeIdx;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-current={current ? "true" : undefined}
                  className={`block border text-center transition-all duration-300 cursor-pointer px-2.5 py-1 sm:px-4 sm:py-1.5 ${
                    current
                      ? "border-earth bg-earth text-paper font-medium shadow-xs"
                      : "border-hairline bg-paper/70 text-soft hover:border-earth/60 hover:text-earth"
                  }`}
                >
                  <span className="block text-[0.65rem] sm:text-xs uppercase tracking-[0.16em] leading-none whitespace-nowrap">
                    {item.city}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  };

  /* Helper to render the layered image cross-fade carousel */
  const renderImageCarousel = (containerClass = "") => (
    <div
      className={`relative w-full overflow-hidden bg-tan group select-none ${containerClass}`}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Stacked image layers for ultra-smooth cross-fading */}
      <div className="absolute inset-0">
        {branchList.map((item, idx) => (
          <div
            key={item.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out will-change-[opacity] ${
              idx === activeIdx ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
            }`}
          >
            <Image
              src={item.image}
              alt={item.alt || `Vasundhara store in ${item.city}`}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover object-center"
              priority={idx === 0}
              unoptimized={!canOptimize(item?.image)}
            />
          </div>
        ))}
      </div>

      {/* Navigation Arrows for Multiple Branches */}
      {branchList.length > 1 && (
        <>
          <div className="absolute inset-y-0 left-2 sm:left-4 flex items-center z-20 pointer-events-none">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous store"
              className="pointer-events-auto flex h-7.5 w-7.5 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-paper/90 text-earth backdrop-blur-sm shadow-md transition-all duration-200 hover:bg-paper hover:text-bark hover:scale-105 active:scale-95 cursor-pointer opacity-80 hover:opacity-100"
            >
              <svg
                className="h-3.5 w-3.5 sm:h-4 sm:w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>
          </div>

          <div className="absolute inset-y-0 right-2 sm:right-4 flex items-center z-20 pointer-events-none">
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next store"
              className="pointer-events-auto flex h-7.5 w-7.5 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-paper/90 text-earth backdrop-blur-sm shadow-md transition-all duration-200 hover:bg-paper hover:text-bark hover:scale-105 active:scale-95 cursor-pointer opacity-80 hover:opacity-100"
            >
              <svg
                className="h-3.5 w-3.5 sm:h-4 sm:w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          </div>

          {/* Dots indicator on bottom of image */}
          <div className="absolute bottom-2.5 sm:bottom-4 left-0 right-0 flex justify-center gap-1.5 z-20 pointer-events-none">
            {branchList.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveIdx(idx)}
                aria-label={`Go to ${branchList[idx].city} store`}
                className={`pointer-events-auto h-1.5 rounded-full transition-all duration-300 ${
                  idx === activeIdx
                    ? "w-5 sm:w-6 bg-earth shadow-sm"
                    : "w-1.5 bg-white/70 hover:bg-white"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );

  /* Helper to render the address & directions block */
  const renderAddressBlock = (isMobile = false) => (
    <div className="flex flex-col items-center">
      {/* Address & Timings with smooth fade */}
      <div
        key={branch.id}
        className={`text-center leading-[1.55] transition-opacity duration-500 animate-fadeIn ${
          isMobile
            ? "mt-2.5 text-[0.82rem] text-slate-600 space-y-0.5"
            : "mt-4 sm:mt-5 text-[0.9rem] sm:text-[0.95rem] text-slate-600 space-y-1"
        }`}
      >
        <address className="not-italic space-y-0.5 sm:space-y-1">
          {branchLines.map((line, idx) => (
            <p key={idx} className="m-0">
              {line}
            </p>
          ))}
        </address>

        {branchHours && (
          <div className="pt-1 space-y-0.5">
            {branchHours.map((hour, idx) => (
              <p key={idx} className="m-0">
                {hour}
              </p>
            ))}
          </div>
        )}

        {branch?.phone && (
          <p className="pt-1.5 font-mono text-[0.8rem] sm:text-[0.85rem] text-earth font-medium">
            {branch.phone}
          </p>
        )}
      </div>

      {/* Directions Link in brand earth color */}
      <div className={isMobile ? "mt-3.5 flex flex-col items-center" : "mt-5 sm:mt-6 flex flex-col items-center"}>
        <DirectionsLink
          branch={branch}
          className={`inline-block uppercase tracking-[0.16em] sm:tracking-[0.18em] font-medium text-earth border-b border-earth pb-0.5 hover:text-bark hover:border-bark transition-colors cursor-pointer ${
            isMobile ? "text-[0.72rem]" : "text-xs sm:text-[0.82rem]"
          }`}
        >
          DIRECTIONS
        </DirectionsLink>

        {!hideBooking && (
          <Link
            href={`/private-viewing?branch=${branch.id}`}
            className="mt-3 sm:mt-4 text-[0.7rem] sm:text-xs tracking-wider text-earth hover:text-bark underline underline-offset-4 transition-colors"
          >
            Book a viewing in {branch.city} →
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={`relative w-full ${backdrop ? "overflow-x-clip" : "overflow-hidden bg-paper"}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {backdrop}
      {/* ══════════════════════════════════════════════════════════════════
          MOBILE VIEW (< lg):
          1. FIRST: "Our Store" Title
          2. BELOW THAT: Images of the branches
          3. BELOW THAT: Branches boxes
          4. BELOW THAT: Address & Timings & Directions
         ══════════════════════════════════════════════════════════════════ */}
      <div className={`flex flex-col lg:hidden w-full ${paper}`}>
        {/* 1. First: Our Store Title */}
        <div className="pt-6 pb-3 px-4 text-center">
          <h2
            id={`${id}-heading-mobile`}
            className="text-xl sm:text-2xl tracking-[0.02em] text-earth leading-tight"
          >
            {heading}
          </h2>

          {intro && (
            <p className="line-clamp-2 mt-1.5 max-w-[42ch] mx-auto text-[0.75rem] text-slate-500 leading-relaxed">
              {intro}
            </p>
          )}
        </div>

        {/* 2. Below that: Images of the branches */}
        {renderImageCarousel("aspect-[16/10] sm:aspect-[16/9] min-h-[190px] sm:min-h-[250px]")}

        {/* 3 & 4. Below that: Branches boxes and Address */}
        <div className="pt-4 pb-8 px-4 text-center flex flex-col items-center">
          {/* 3. Branches boxes */}
          {renderCityTabs("mb-3.5")}

          {/* 4. Address, Timings & Directions */}
          {renderAddressBlock(true)}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          DESKTOP VIEW (>= lg):
          Classic 50/50 Split Layout:
          - Left: Title -> Branches Boxes -> Address -> Directions Link
          - Right: Full-bleed Branch Exterior Image
         ══════════════════════════════════════════════════════════════════ */}
      <div className={`hidden lg:grid lg:grid-cols-2 w-full lg:min-h-[460px] xl:min-h-[500px] ${paper}`}>
        {/* Left Column: Vertically & Horizontally Centered Content */}
        <div className={`flex flex-col items-center justify-center ${paper} px-10 lg:px-14 xl:px-20 py-10 lg:py-12 text-center`}>
          <div className="mx-auto w-full max-w-md flex flex-col items-center">
            {/* Store Heading in brand earth color */}
            <h2
              id={`${id}-heading`}
              className="text-2xl sm:text-3xl lg:text-[1.95rem] tracking-[0.02em] text-earth leading-tight"
            >
              {heading}
            </h2>

            {intro && (
              <p className="line-clamp-2 mt-2 max-w-[42ch] text-xs sm:text-sm text-slate-500 leading-relaxed">
                {intro}
              </p>
            )}

            {/* Box City Selector below title */}
            {renderCityTabs("mt-4 mb-4 sm:mt-5 sm:mb-5")}

            {/* Address & Directions */}
            {renderAddressBlock(false)}
          </div>
        </div>

        {/* Right Column: Branch Image */}
        {renderImageCarousel("lg:h-full lg:min-h-[460px] xl:min-h-[500px]")}
      </div>

      {/* Optional Meenakari Garland Running Border */}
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
