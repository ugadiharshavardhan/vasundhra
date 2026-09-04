"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { BRANCHES } from "@/data/branches";
import { DirectionsLink } from "./DirectionsLink";

const AUTO_PLAY_DELAY = 4500; // ms

export function Branches() {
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
      className="overflow-hidden bg-paper py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[78rem] px-6 sm:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 pb-8">
          <div>
            <p className="script text-earth tracking-widest text-xs mb-2">Our Presence</p>
            <h2 className="max-w-[18ch] font-display text-section leading-[1.15] text-ink">
              Where to Find Us
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous location"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/20 bg-leaf text-ink/80 transition-all hover:border-earth hover:bg-ink hover:text-leaf"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next location"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/20 bg-leaf text-ink/80 transition-all hover:border-earth hover:bg-ink hover:text-leaf"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        {/* Featured Branch Carousel Card */}
        <div
          key={currentBranch.id}
          className="relative overflow-hidden rounded-sm border border-earth/25 bg-leaf shadow-md transition-all duration-500 animate-fadeIn"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 lg:items-stretch">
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
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-10 lg:p-12">
              <div>
                <div className="flex items-center justify-between">
                  <p className="script text-earth text-xs tracking-widest uppercase">{currentBranch.kind}</p>
                  <span className="font-mono text-xs text-ink/40">
                    0{activeIdx + 1} of 0{BRANCHES.length}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-3xl sm:text-4xl text-ink">{currentBranch.city}</h3>

                <address className="mt-6 not-italic leading-[1.8] text-sm text-ink/80">
                  {currentBranch.lines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>
              </div>

              <div className="mt-8 border-t border-ink/10 pt-6 space-y-3">
                <Link
                  href={`/private-viewing?branch=${currentBranch.id}`}
                  className="w-full bg-ink px-4 py-3 text-leaf text-xs font-medium tracking-widest text-center transition-all hover:bg-bark flex items-center justify-center gap-2 shadow-sm"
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
      </div>
    </section>
  );
}


