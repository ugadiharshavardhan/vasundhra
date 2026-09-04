"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { BRANCHES } from "@/data/branches";
import { DirectionsLink } from "./DirectionsLink";
import { FacetRule } from "./Ornaments";

const AUTO_PLAY_DELAY = 4500; // ms

export function Stores() {
  const [activeIdx, setActiveIdx] = useState(0);
  const touchStartRef = useRef(0);
  const touchEndRef = useRef(0);

  const nextSlide = () => {
    setActiveIdx((prev) => (prev + 1) % BRANCHES.length);
  };

  const prevSlide = () => {
    setActiveIdx((prev) => (prev - 1 + BRANCHES.length) % BRANCHES.length);
  };

  // Guaranteed automatic cycling non-stop
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % BRANCHES.length);
    }, AUTO_PLAY_DELAY);
    return () => clearInterval(timer);
  }, [activeIdx]);

  // Touch swipe support for mobile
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

  const currentBranch = BRANCHES[activeIdx];

  return (
    <section
      id="stores"
      aria-labelledby="stores-heading"
      className="bg-paper overflow-hidden py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[78rem] px-6 sm:px-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 pb-8">
          <div>
            <p className="script text-earth tracking-widest text-xs mb-2">
              Three Salon Locations
            </p>
            <h2
              id="stores-heading"
              className="max-w-[18ch] font-display text-section leading-[1.15] text-ink"
            >
              Our Salons & Boutiques
            </h2>
            <p className="mt-3 max-w-[50ch] text-sm leading-relaxed text-ink/75">
              Three doors across Telangana and Andhra Pradesh. Pieces are best seen
              in person under true daylight — come in, and nothing stays behind glass.
            </p>
          </div>

          {/* Carousel Next/Prev Controls */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous branch"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/20 bg-leaf text-ink/80 transition-all hover:border-earth hover:bg-ink hover:text-leaf shadow-sm"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next branch"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/20 bg-leaf text-ink/80 transition-all hover:border-earth hover:bg-ink hover:text-leaf shadow-sm"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        {/* Featured Branch Carousel Card with smooth transition and 50/50 Half-and-Half Split */}
        <div
          key={currentBranch.id}
          className="relative overflow-hidden rounded-sm border border-earth/25 bg-leaf shadow-lg transition-all duration-500 animate-fadeIn"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 lg:items-stretch">
            {/* Branch Image Column - Exactly Half (50%) of the Card */}
            <div className="relative w-full h-full min-h-[22rem] sm:min-h-[28rem] lg:min-h-[32rem] overflow-hidden bg-tan/30">
              <Image
                src={currentBranch.image}
                alt={currentBranch.alt}
                fill
                unoptimized
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover transition-transform duration-700 hover:scale-105"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent lg:hidden" />
              <div className="absolute bottom-4 left-4 lg:hidden text-leaf">
                <span className="script text-[0.65rem] uppercase tracking-widest bg-ink/70 px-2.5 py-1">
                  {currentBranch.city} • 0{activeIdx + 1} / 0{BRANCHES.length}
                </span>
              </div>
            </div>

            {/* Branch Details Column - Exactly Half (50%) of the Card */}
            <div className="flex flex-col justify-between p-6 sm:p-10 lg:p-12">
              <div>
                <div className="flex items-center justify-between">
                  <p className="script text-earth text-xs tracking-widest uppercase">{currentBranch.kind}</p>
                  <span className="font-mono text-xs text-ink/40">
                    0{activeIdx + 1} of 0{BRANCHES.length}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl leading-[1.1] text-ink">
                  {currentBranch.city}
                </h3>

                <address className="mt-6 not-italic leading-[1.8] text-sm text-ink/80">
                  {currentBranch.lines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>

                {currentBranch.hours && (
                  <div className="mt-4 border-t border-ink/10 pt-3 text-xs text-ink/70">
                    {currentBranch.hours.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Buttons: Navigate to /private-viewing & Directions */}
              <div className="mt-8 border-t border-ink/10 pt-6 space-y-3">
                <Link
                  href={`/private-viewing?branch=${currentBranch.id}`}
                  className="w-full bg-ink px-5 py-3.5 text-leaf text-xs font-medium tracking-widest text-center transition-all hover:bg-bark flex items-center justify-center gap-2 shadow-sm"
                >
                  <span>Book Private Viewing at {currentBranch.city}</span>
                  <span aria-hidden="true">→</span>
                </Link>

                <div className="text-center">
                  <DirectionsLink
                    branch={currentBranch}
                    className="script inline-block border-b border-earth/60 pb-1 text-bark text-xs transition-colors hover:border-bark hover:text-ink"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Carousel Pagination Dots */}
        <div className="mt-6 flex justify-center items-center gap-2">
          {BRANCHES.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === activeIdx ? "w-8 bg-earth" : "w-2 bg-ink/20 hover:bg-ink/40"
              }`}
            />
          ))}
        </div>

        <FacetRule className="mt-12 max-w-[20rem] mx-auto text-earth/40" />
      </div>
    </section>
  );
}


