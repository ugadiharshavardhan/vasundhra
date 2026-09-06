"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { BRANCHES } from "@/data/branches";
import { DirectionsLink } from "./DirectionsLink";

const AUTO_PLAY_DELAY = 6500; // ms

/* The three salons, one at a time.

   The card it used to sit in had a border, a radius and a large shadow, and
   the whole thing floated above a page that has no other floating objects on
   it. The photograph and the address are simply laid out on the paper now,
   and the only line on the section is the rule under the address. */
export function Stores() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartRef = useRef(0);
  const touchEndRef = useRef(0);

  const nextSlide = () => setActiveIdx((prev) => (prev + 1) % BRANCHES.length);
  const prevSlide = () =>
    setActiveIdx((prev) => (prev - 1 + BRANCHES.length) % BRANCHES.length);

  /* Reading an address is not something to do against a clock, so the cycle
     stops while a pointer is over the section or a control has focus. */
  useEffect(() => {
    if (paused) return undefined;
    const timer = setInterval(nextSlide, AUTO_PLAY_DELAY);
    return () => clearInterval(timer);
  }, [paused]);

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

  const branch = BRANCHES[activeIdx];

  return (
    <section
      id="stores"
      aria-labelledby="stores-heading"
      className="border-t border-hairline bg-paper"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="mx-auto max-w-[84rem] px-6 py-20 sm:px-10 lg:py-28">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 id="stores-heading" className="max-w-[18ch] text-section leading-[1.1]">
              Three doors
            </h2>
            <p className="mt-5 max-w-[52ch] prose-line text-soft">
              Hyderabad, Vijayawada and Visakhapatnam. Pieces are best seen
              under true daylight, and nothing stays behind glass.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous salon"
              className="flex h-10 w-10 items-center justify-center border border-hairline text-soft transition-colors hover:border-earth hover:text-ink"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.25}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next salon"
              className="flex h-10 w-10 items-center justify-center border border-hairline text-soft transition-colors hover:border-earth hover:text-ink"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.25}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        {/* The three cities, named, and above the salon rather than under it.

            It sat below the photograph and the address, which meant the
            control that chooses what you are looking at came after the thing
            it chooses — you read a salon, then found out there were two more.
            At the top it is a set of tabs, which is what it always was.

            This was a row of anonymous rules once: you could tell there were
            three salons and which one you were on, but not what the other two
            were, so there was no reason to press one. Naming them is what
            turns the control into a way of choosing a city. */}
        <nav aria-label="Choose a salon" className="mt-12">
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

        <div
          className="mt-10 grid gap-10 pt-4 lg:mt-12 lg:grid-cols-12 lg:gap-16"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div key={branch.id} className="animate-fadeIn relative aspect-[4/3] w-full bg-tan lg:col-span-7 lg:aspect-[3/2]">
            <Image
              src={branch.image}
              alt={branch.alt}
              fill
              sizes="(min-width: 1024px) 58vw, 100vw"
              className="object-cover"
              priority
            />
          </div>

          <div className="lg:col-span-5">
            <h3 className="mt-2 text-section leading-none">{branch.city}</h3>

            <address className="mt-7 not-italic text-[0.95rem] prose-line text-soft">
              {branch.lines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </address>

            {branch.hours && (
              <div className="mt-6 border-t border-hairline pt-5 text-[0.9rem] text-soft">
                {branch.hours.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-x-10 gap-y-4">
              <Link
                href={`/private-viewing?branch=${branch.id}`}
                className="rule-link script"
              >
                Book a viewing in {branch.city}
              </Link>
              <DirectionsLink branch={branch} className="rule-link script" />
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
