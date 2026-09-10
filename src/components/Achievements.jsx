"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

const DEFAULT_IMAGE = "/photos/web/full/VD_12.03.25_96696.webp";

export function Achievements({ achievements = [] }) {
  const [selectedAchievement, setSelectedAchievement] = useState(null);
  const [nudgeOffset, setNudgeOffset] = useState(0);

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

  // Exactly two identical runs for seamless -50% CSS infinite marquee
  const run = [...achievements, ...achievements];

  // Manual nudge step (Previous / Next)
  const handleNudge = (direction) => {
    const step = 300;
    setNudgeOffset((prev) => (direction === "next" ? prev - step : prev + step));
  };

  return (
    <>
      <section
        id="house-achievements"
        aria-labelledby="achievements-heading"
        className="border-t border-hairline/80 bg-paper py-10 sm:py-14 md:py-16 overflow-hidden select-none"
      >
        {/* Header with Navigation Controls (Autoplay button removed) */}
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 sm:mb-8 gap-4">
            <div className="text-center sm:text-left">
              <p className="text-[0.65rem] sm:text-[0.7rem] tracking-[0.28em] text-earth uppercase font-display mb-1.5 flex items-center justify-center sm:justify-start gap-2">
                <span className="inline-block h-px w-5 bg-earth/40" />
                <span>HOUSE DISTINCTIONS</span>
                <span className="inline-block h-px w-5 bg-earth/40" />
              </p>

              <h2
                id="achievements-heading"
                className="text-base sm:text-lg md:text-xl text-neutral-900 tracking-[0.14em] uppercase font-display leading-snug"
              >
                Enduring Milestones & Honours
              </h2>

              <p className="text-[0.72rem] sm:text-xs text-neutral-600 font-description italic mt-1 max-w-md">
                Generational trust, master karigar craftsmanship, and national acclaim. Click any card to read story.
              </p>
            </div>

            {/* Manual Navigation Arrows */}
            <div className="flex items-center justify-center sm:justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleNudge("prev")}
                aria-label="Previous achievement"
                className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-earth/50 bg-[#fbf9f4] text-earth transition-colors duration-200 hover:bg-earth hover:text-paper focus:outline-none focus:ring-1 focus:ring-earth/50"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>

              <button
                type="button"
                onClick={() => handleNudge("next")}
                aria-label="Next achievement"
                className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-earth/50 bg-[#fbf9f4] text-earth transition-colors duration-200 hover:bg-earth hover:text-paper focus:outline-none focus:ring-1 focus:ring-earth/50"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Full-Bleed End-to-End Gliding Rail (True Screen Edge to Screen Edge via CSS Marquee) */}
        <div className="achievements-viewport">
          <div
            className="transition-transform duration-500 ease-out"
            style={{ transform: `translateX(${nudgeOffset}px)` }}
          >
            <div
              className="achievements-track"
              style={{
                animationPlayState: selectedAchievement ? "paused" : undefined,
                animationDuration: "55s",
              }}
            >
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
                      className="flex flex-col h-full bg-[#fbf9f4] border border-[#9a6a3e]/30 shadow-[0_2px_12px_rgba(43,39,33,0.04)] overflow-hidden cursor-pointer"
                    >
                      {/* Top Badge Bar */}
                      <div className="flex items-center justify-between px-3.5 py-2 bg-white/60 border-b border-hairline/50">
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-earth/10 text-earth text-[0.62rem] font-display font-medium tracking-[0.14em] uppercase border border-earth/20">
                          <span>✦</span>
                          <span>{item.highlight || "Milestone"}</span>
                        </span>

                        <span className="text-[0.6rem] font-mono tracking-[0.16em] text-neutral-400">
                          NO. 0{originalIndex + 1}
                        </span>
                      </div>

                      {/* Image Showcase (Clean, Stable, NO hover zoom or scale) */}
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-100">
                        <Image
                          src={imageSrc}
                          alt={echo ? "" : item.title}
                          fill
                          sizes="(min-width: 1024px) 22rem, (min-width: 640px) 19rem, 17rem"
                          loading={!echo && idx < 4 ? "eager" : "lazy"}
                          className="object-cover"
                          unoptimized={Boolean(imageSrc?.startsWith("http"))}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent pointer-events-none" />
                      </div>

                      {/* Content Box */}
                      <div className="flex flex-col flex-1 p-3.5 sm:p-4 bg-[#fbf9f4]">
                        {item.subtitle && (
                          <p className="text-[0.6rem] tracking-[0.2em] uppercase text-earth font-display font-medium mb-1">
                            {item.subtitle}
                          </p>
                        )}

                        <h3 className="text-xs sm:text-[0.84rem] text-neutral-900 font-display font-medium leading-snug mb-1.5">
                          {item.title}
                        </h3>

                        <p className="text-[0.7rem] sm:text-[0.74rem] font-description text-neutral-600 leading-relaxed line-clamp-2 mb-3">
                          {item.description}
                        </p>

                        {/* Hallmark Footer with Tap to read prompt */}
                        <div className="mt-auto pt-2 border-t border-hairline/40 flex items-center justify-between text-[0.58rem] tracking-[0.18em] uppercase text-neutral-400 font-display">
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
