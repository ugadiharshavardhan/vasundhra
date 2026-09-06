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
      <div className="mx-auto max-w-[84rem] px-6 sm:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 pb-8">
          <div>
            <h2 className="max-w-[18ch] text-section leading-[1.1]">
              Where to find us
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous location"
              className="flex h-10 w-10 items-center justify-center border border-hairline text-soft transition-colors hover:border-earth hover:text-ink"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next location"
              className="flex h-10 w-10 items-center justify-center border border-hairline text-soft transition-colors hover:border-earth hover:text-ink"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        {/* The same named list the home page carries, in the same place: at
            the top, where a control that chooses which salon you are reading
            belongs. Under the address it came after the thing it chooses. */}
        <nav aria-label="Choose a salon">
          <div className="relative border-b border-hairline">
            <ul className="grid grid-cols-3">
              {BRANCHES.map((item, idx) => {
                const current = idx === activeIdx;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      aria-current={current ? "true" : undefined}
                      className={`w-full py-5 pr-2 text-left transition-colors duration-200 ${
                        current
                          ? "text-ink font-medium"
                          : "text-soft hover:text-ink"
                      }`}
                    >
                      <span className="text-base sm:text-title leading-none tracking-tight block">
                        {item.city}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {/* Smooth sliding underline indicator below the branch titles */}
            <div
              aria-hidden="true"
              className="absolute -bottom-[1px] left-0 h-[2px] bg-earth transition-transform duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] will-change-transform"
              style={{
                width: `${100 / BRANCHES.length}%`,
                transform: `translateX(${activeIdx * 100}%)`,
              }}
            />
          </div>
        </nav>

        {/* The salon, laid on the paper. It used to be a bordered, shadowed
            card floating above a page with nothing else floating on it. */}
        <div
          key={currentBranch.id}
          className="animate-fadeIn relative mt-10 pt-4 transition-all duration-500"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-stretch lg:gap-16">
            <div className="relative w-full h-full min-h-[22rem] sm:min-h-[28rem] lg:min-h-[32rem] overflow-hidden bg-tan">
              <Image
                src={currentBranch.image}
                alt={currentBranch.alt}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
                priority
              />
            </div>

            <div className="flex flex-col justify-between">
              <div>
                <h3 className="text-section leading-none">{currentBranch.city}</h3>

                <address className="mt-6 not-italic leading-[1.8] text-sm text-soft">
                  {currentBranch.lines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-10 gap-y-4 border-t border-hairline pt-8">
                <Link
                  href={`/private-viewing?branch=${currentBranch.id}`}
                  className="rule-link script"
                >
                  Book a viewing in {currentBranch.city}
                </Link>
                <DirectionsLink branch={currentBranch} className="rule-link script" />
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}


