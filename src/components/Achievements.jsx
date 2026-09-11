"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";

import { Ghost, Ground, Plate, TONE } from "./Folio";

const DEFAULT_IMAGE = "/photos/web/full/VD_12.03.25_96696.webp";

// Time for one full set of cards to drift past, and for an arrow nudge to settle.
const LOOP_MS = 55000;
const NUDGE_MS = 500;

export function Achievements({ achievements = [] }) {
  const [selectedAchievement, setSelectedAchievement] = useState(null);
  // How many back-to-back copies of the set the rail needs to cover the viewport.
  const [copies, setCopies] = useState(2);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  // Rail position in px, wrapped into one set's width when drawn, so the
  // auto drift and the arrows share it and the rail never runs out.
  const rail = useRef({
    pos: 0,
    setWidth: 0,
    step: 0,
    nudge: null,
    hovered: false,
    focused: false,
    modal: false,
    reduced: false,
  });
  const count = achievements?.length ?? 0;

  // Measure one set and one card, and add copies until a wrap is never visible.
  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track || count === 0) return;

    const measure = () => {
      const cells = track.children;
      if (cells.length <= count) return;
      const setWidth = cells[count].offsetLeft - cells[0].offsetLeft;
      if (setWidth <= 0) return;

      const r = rail.current;
      if (r.setWidth) r.pos = (r.pos / r.setWidth) * setWidth;
      r.setWidth = setWidth;
      r.step = setWidth / count;
      // Enough copies for the rail at twice this width, and never fewer
      // than before: browser zoom resizes the viewport, and a copy mounted
      // or dropped there would fetch its photographs all over again.
      const needed = Math.max(2, Math.ceil((viewport.clientWidth * 2) / setWidth) + 1);
      setCopies((current) => Math.max(current, needed));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(track);
    return () => observer.disconnect();
  }, [count]);

  // One frame loop drives both the continuous drift and the arrow nudges.
  useEffect(() => {
    const track = trackRef.current;
    if (!track || count === 0) return;

    const r = rail.current;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    r.reduced = media.matches;
    const onMotionChange = (e) => {
      r.reduced = e.matches;
    };
    media.addEventListener("change", onMotionChange);

    let frame;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(now - last, 100);
      last = now;

      if (r.setWidth > 0) {
        if (r.nudge) {
          const t = Math.min((now - r.nudge.start) / NUDGE_MS, 1);
          r.pos = r.nudge.from + r.nudge.delta * (1 - (1 - t) ** 3);
          if (t === 1) r.nudge = null;
        } else if (!(r.hovered || r.focused || r.modal || r.reduced)) {
          r.pos += (r.setWidth / LOOP_MS) * dt;
        }

        const offset = ((r.pos % r.setWidth) + r.setWidth) % r.setWidth;
        if (!r.nudge) r.pos = offset;
        track.style.transform = `translate3d(${-offset}px, 0, 0)`;
      }

      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      media.removeEventListener("change", onMotionChange);
    };
  }, [count]);

  useEffect(() => {
    rail.current.modal = Boolean(selectedAchievement);
  }, [selectedAchievement]);

  // Lock body scroll when modal is open & listen for ESC key
  useEffect(() => {
    if (!selectedAchievement) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setSelectedAchievement(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedAchievement]);

  if (!achievements || achievements.length === 0) {
    return null;
  }

  // Back-to-back copies of the set; the rail wraps by exactly one set's width.
  const run = Array.from({ length: copies }, () => achievements).flat();

  // Move one card along, landing on a card edge. Clicks during a nudge stack.
  const handleNudge = (direction) => {
    const r = rail.current;
    if (!r.step) return;
    const base = r.nudge ? r.nudge.from + r.nudge.delta : r.pos;
    const target =
      direction === "next"
        ? (Math.floor(base / r.step + 0.01) + 1) * r.step
        : (Math.ceil(base / r.step - 0.01) - 1) * r.step;

    if (r.reduced) {
      r.nudge = null;
      r.pos = target;
    } else {
      r.nudge = { from: r.pos, delta: target - r.pos, start: performance.now() };
    }
  };

  return (
    <>
      <section
        id="house-achievements"
        aria-labelledby="achievements-heading"
        className="relative py-10 sm:py-14 md:py-16 overflow-x-clip select-none"
      >
        <Ground tone={TONE.milestones} />

        {/* The lake: deer and the fort on one side, the chhatri and its
            peacock on the other, framing the rail. It is the folio's
            ink-only plate, already thinned to a whisper behind the cards,
            so the sandstone shows through its middle; soft-ends fades
            whatever top and foot a wide screen's cover crop leaves. On a
            phone the section is taller than the plate, so it is anchored
            to the foot and the figures stand under the rail. */}
        <Plate
          name="lake"
          className="folio-soft-ends inset-x-0 bottom-0 h-auto w-full md:inset-0 md:h-full md:object-cover md:object-center"
        />

        {/* A spray of the lake's flowers carried down into the exhibitions. */}
        <Ghost
          name="flowers-right"
          opacity={0.3}
          className="-bottom-24 right-[4%] hidden w-[20rem] md:block lg:w-[24rem]"
        />

        {/* Header with Navigation Controls (Autoplay button removed) */}
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 sm:mb-8 gap-4">
            <div className="text-center sm:text-left">
              <p className="text-[0.65rem] sm:text-[0.7rem] tracking-[0.28em] text-earth uppercase font-display mb-1.5 flex items-center justify-center sm:justify-start gap-2">
                <span className="inline-block h-px w-5 bg-gold/60" />
                <span>HOUSE DISTINCTIONS</span>
                <span className="inline-block h-px w-5 bg-gold/60" />
              </p>

              <h2
                id="achievements-heading"
                className="text-base sm:text-lg md:text-xl text-ink tracking-[0.14em] uppercase font-display leading-snug"
              >
                Enduring Milestones & Honours
              </h2>

              <p className="text-[0.72rem] sm:text-xs text-soft font-description italic mt-1 max-w-md">
                Generational trust, master karigar craftsmanship, and national acclaim. Click any card to read story.
              </p>
            </div>

            {/* Manual Navigation Arrows */}
            <div className="flex items-center justify-center sm:justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleNudge("prev")}
                aria-label="Previous achievement"
                className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-gold/60 bg-[#fbf4e6] text-earth transition-colors duration-200 hover:bg-earth hover:text-paper focus:outline-none focus:ring-1 focus:ring-earth/50"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>

              <button
                type="button"
                onClick={() => handleNudge("next")}
                aria-label="Next achievement"
                className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-gold/60 bg-[#fbf4e6] text-earth transition-colors duration-200 hover:bg-earth hover:text-paper focus:outline-none focus:ring-1 focus:ring-earth/50"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Full-bleed rail, screen edge to screen edge, moved by the frame loop above */}
        <div
          ref={viewportRef}
          className="achievements-viewport py-3"
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") rail.current.hovered = true;
          }}
          onPointerLeave={() => {
            rail.current.hovered = false;
          }}
          onFocus={() => {
            rail.current.focused = true;
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) rail.current.focused = false;
          }}
        >
          <div ref={trackRef} className="achievements-track">
              {run.map((item, idx) => {
                const echo = idx >= achievements.length;
                const originalIndex = idx % achievements.length;
                const imageSrc = item.image || DEFAULT_IMAGE;

                return (
                  <div
                    key={`${item.id || item.title}-${idx}`}
                    className="achievements-cell"
                    data-echo={echo ? "" : undefined}
                    aria-hidden={echo ? "true" : undefined}
                  >
                    <article
                      onClick={() => setSelectedAchievement(item)}
                      className="folio-card flex flex-col h-full overflow-hidden cursor-pointer"
                    >
                      {/* Top Badge Bar */}
                      <div className="flex items-center justify-between px-3.5 py-2 border-b border-gold/25">
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-gold/10 text-earth text-[0.62rem] font-display font-medium tracking-[0.14em] uppercase border border-gold/35">
                          <span>✦</span>
                          <span>{item.highlight || "Milestone"}</span>
                        </span>

                        <span className="text-[0.6rem] font-mono tracking-[0.16em] text-faint">
                          NO. 0{originalIndex + 1}
                        </span>
                      </div>

                      {/* Image Showcase (Clean, Stable, NO hover zoom or scale) */}
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-tan">
                        <Image
                          src={imageSrc}
                          alt={echo ? "" : item.title}
                          fill
                          sizes="(min-width: 1024px) 22rem, (min-width: 640px) 19rem, 17rem"
                          loading={!echo && idx < 4 ? "eager" : "lazy"}
                          className="object-cover"
                          unoptimized={Boolean(imageSrc?.startsWith("http"))}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#3a2616]/25 via-transparent to-transparent pointer-events-none" />
                      </div>

                      {/* Content Box */}
                      <div className="flex flex-col flex-1 p-3.5 sm:p-4">
                        {item.subtitle && (
                          <p className="text-[0.6rem] tracking-[0.2em] uppercase text-earth font-display font-medium mb-1">
                            {item.subtitle}
                          </p>
                        )}

                        <h3 className="text-xs sm:text-[0.84rem] text-ink font-display font-medium leading-snug mb-1.5">
                          {item.title}
                        </h3>

                        <p className="text-[0.7rem] sm:text-[0.74rem] font-description text-soft leading-relaxed line-clamp-2 mb-3">
                          {item.description}
                        </p>

                        {/* Hallmark Footer with Tap to read prompt */}
                        <div className="mt-auto pt-2 border-t border-gold/25 flex items-center justify-between text-[0.58rem] tracking-[0.18em] uppercase text-faint font-display">
                          <span className="text-earth/90">Read Story →</span>
                          <span className="text-earth">✦ Verified</span>
                        </div>
                      </div>
                    </article>
                  </div>
                );
              })}
          </div>
        </div>
      </section>

      {/* ── Detail Popup Modal ── */}
      {selectedAchievement && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-achievement-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4 sm:p-6 animate-in fade-in duration-200"
          onClick={() => setSelectedAchievement(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#fcfaf5] border border-earth/40 shadow-2xl rounded-none p-6 sm:p-8 select-text"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setSelectedAchievement(null)}
              aria-label="Close milestone details"
              className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full border border-neutral-300 text-neutral-600 hover:border-earth hover:text-earth hover:bg-earth/5 transition-colors focus:outline-none"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>

            {/* Modal Image Header */}
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-100 border border-hairline/60 mb-5">
              <Image
                src={selectedAchievement.image || DEFAULT_IMAGE}
                alt={selectedAchievement.title}
                fill
                sizes="(min-width: 640px) 600px, 90vw"
                className="object-cover"
                unoptimized={Boolean(selectedAchievement.image?.startsWith("http"))}
              />
              <div className="absolute bottom-3 left-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#fcfaf5]/95 backdrop-blur-sm border border-earth/40 text-earth font-display text-xs tracking-[0.2em] uppercase font-medium shadow-sm">
                  <span>✦</span>
                  <span>{selectedAchievement.highlight}</span>
                </span>
              </div>
            </div>

            {/* Category / Subtitle */}
            {selectedAchievement.subtitle && (
              <p className="text-[0.68rem] tracking-[0.24em] uppercase text-earth font-display font-medium mb-1">
                {selectedAchievement.subtitle}
              </p>
            )}

            {/* Main Title */}
            <h3
              id="modal-achievement-title"
              className="text-lg sm:text-xl md:text-2xl text-neutral-900 font-display font-medium leading-snug tracking-wide mb-3"
            >
              {selectedAchievement.title}
            </h3>

            {/* Delicate gold divider */}
            <div className="h-px w-12 bg-earth/50 mb-4" />

            {/* Comprehensive Explanation Narrative */}
            <div className="space-y-3 font-description text-neutral-700 text-xs sm:text-sm leading-relaxed">
              <p className="font-medium text-neutral-900">
                {selectedAchievement.description}
              </p>
              {selectedAchievement.body && (
                <p className="text-neutral-600">
                  {selectedAchievement.body}
                </p>
              )}
            </div>

            {/* Modal Footer */}
            <div className="mt-6 pt-4 border-t border-hairline flex items-center justify-between">
              <span className="text-[0.65rem] tracking-[0.22em] uppercase text-neutral-400 font-display">
                Vasundhara Diamond Roof • Archival Record
              </span>

              <button
                type="button"
                onClick={() => setSelectedAchievement(null)}
                className="px-4 py-1.5 border border-earth/70 text-earth text-xs tracking-[0.16em] uppercase font-display font-medium hover:bg-earth hover:text-paper transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
