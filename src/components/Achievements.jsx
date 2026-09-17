"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import DepthCarousel from "./DepthCarousel";
import { Ghost, Ground, Plate, TONE } from "./Folio";
import { HeritageFrame } from "./HeritageFrame";
import { canOptimize } from "@/lib/imageUrl";

const DEFAULT_IMAGE = "/photos/web/full/VD_12.03.25_96696.webp";

export function Achievements({ achievements = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedAchievement, setSelectedAchievement] = useState(null);

  const count = achievements?.length ?? 0;

  // Ensure there are at least 12 items (repeating the achievements array)
  // so that 1 card is in front and exactly 3 cards are ALWAYS visible in the background stack!
  const carouselItems = useMemo(() => {
    if (!achievements || achievements.length === 0) return [];
    const minItems = 12;
    const repeatCount = Math.max(3, Math.ceil(minItems / achievements.length));
    const repeated = Array.from({ length: repeatCount }, () => achievements).flat();
    return repeated.map((item, idx) => ({
      ...item,
      carouselKey: `${item.id || item.title}-${idx}`,
      image: item.image || DEFAULT_IMAGE,
      alt: item.title || "Vasundhara Milestone",
    }));
  }, [achievements]);

  const activeItem = useMemo(() => {
    if (count === 0) return null;
    const safeIdx = ((activeIndex % count) + count) % count;
    return achievements[safeIdx] || achievements[0];
  }, [achievements, activeIndex, count]);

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

  return (
    <>
      <section
        id="house-achievements"
        aria-labelledby="achievements-heading"
        className="relative py-12 sm:py-16 md:py-20 overflow-x-clip select-none"
      >
        <Ground tone={TONE.milestones} />

        {/* Folio lake plate and flora framing */}
        <Plate
          name="lake"
          className="folio-soft-ends inset-x-0 bottom-0 h-auto w-full md:inset-0 md:h-full md:object-cover md:object-center"
        />

        <Ghost
          name="flowers-right"
          opacity={0.3}
          className="-bottom-24 right-[4%] hidden w-[20rem] md:block lg:w-[24rem]"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 z-10">
          {/* Section Header */}
          <div className="text-center mb-8 sm:mb-12">
            <p className="text-[0.65rem] sm:text-[0.7rem] tracking-[0.28em] text-earth uppercase font-display mb-2 flex items-center justify-center gap-2">
              <span className="inline-block h-px w-6 bg-gold/60" />
              <span>HOUSE DISTINCTIONS</span>
              <span className="inline-block h-px w-6 bg-gold/60" />
            </p>

            <h2
              id="achievements-heading"
              className="text-xl sm:text-2xl md:text-3xl text-ink tracking-[0.14em] uppercase font-display leading-snug"
            >
              Enduring Milestones &amp; Honours
            </h2>

            <p className="text-[0.75rem] sm:text-xs text-soft font-description italic mt-1.5 max-w-lg mx-auto">
              Generational trust, master karigar craftsmanship, and national acclaim. Click any card in the stack to explore.
            </p>
          </div>

          {/* 2-Column Showcase (Swapped: Left = Description, Right = 3D Depth Carousel Animation) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Synchronized Description Panel */}
            <div className="lg:col-span-5 flex flex-col justify-center order-2 lg:order-1">
              {activeItem && (
                <article
                  key={activeItem.id || activeIndex}
                  className="heritage-card overflow-hidden flex flex-col px-7 py-8 sm:px-10 sm:py-10 lg:px-11 lg:py-11"
                >
                  {/* Ivory paper, a jaali at the margins and a fine gold
                      frame with cusped corners: drawn, so it stays neat at
                      any size and never competes with the words. */}
                  <HeritageFrame />

                  <div className="relative z-10 flex flex-col flex-1">
                    {/* Top Badge Bar */}
                    <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-gold/25">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold/15 text-earth text-[0.68rem] font-display font-medium tracking-[0.16em] uppercase border border-gold/40">
                        <span>✦</span>
                        <span>{activeItem.highlight || "Milestone"}</span>
                      </span>

                      <span className="text-[0.65rem] font-mono tracking-[0.2em] text-faint">
                        RECORD 0{activeIndex + 1} / 0{count}
                      </span>
                    </div>

                    {/* Category / Subtitle */}
                    {activeItem.subtitle && (
                      <p className="text-[0.68rem] sm:text-[0.72rem] tracking-[0.22em] uppercase text-earth font-display font-medium mb-2">
                        {activeItem.subtitle}
                      </p>
                    )}

                    {/* Main Milestone Title */}
                    <h3 className="text-lg sm:text-xl md:text-2xl text-ink font-display font-medium leading-snug mb-3 tracking-wide">
                      {activeItem.title}
                    </h3>

                    {/* Delicate Gold Accent Divider */}
                    <div className="h-px w-12 bg-gold/60 mb-4" />

                    {/* Description Narrative */}
                    <p className="text-[0.84rem] sm:text-[0.9rem] font-description text-neutral-800 leading-relaxed mb-4">
                      {activeItem.description}
                    </p>

                    {/* Extended Body if Available */}
                    {activeItem.body && (
                      <p className="text-[0.78rem] sm:text-[0.84rem] font-description text-neutral-600 leading-relaxed mb-4">
                        {activeItem.body}
                      </p>
                    )}

                    {/* Milestone Navigation Indicators & Read Story Button */}
                    <div className="pt-4 mt-auto border-t border-gold/25 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {achievements.map((item, idx) => (
                          <span
                            key={item.id || idx}
                            className={`inline-block transition-all duration-300 rounded-full ${
                              idx === activeIndex
                                ? "w-7 h-1.5 bg-earth"
                                : "w-1.5 h-1.5 bg-gold/40"
                            }`}
                            title={`Milestone ${idx + 1}: ${item.highlight || ""}`}
                          />
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedAchievement(activeItem)}
                        className="inline-flex items-center gap-1.5 text-[0.68rem] sm:text-[0.74rem] font-display uppercase tracking-[0.18em] text-earth hover:text-bark transition-colors cursor-pointer font-medium"
                      >
                        <span>Read Story</span>
                        <span>→</span>
                      </button>
                    </div>
                  </div>
                </article>
              )}
            </div>

            {/* Right Column: 3D Depth Carousel Animation with larger images */}
            <div className="lg:col-span-7 relative flex items-center justify-center w-full min-h-[500px] sm:min-h-[540px] md:min-h-[580px] lg:min-h-[620px] order-1 lg:order-2">
              <div className="w-full h-[510px] sm:h-[550px] md:h-[580px] lg:h-[600px] relative">
                <DepthCarousel
                  items={carouselItems}
                  cardWidth={360}
                  cardHeight={470}
                  radius={18}
                  tint="#140f0a"
                  depth={180}
                  spread={65}
                  tilt={16}
                  tiltDirection="right"
                  perspective={1400}
                  visibleCards={4}
                  falloff={0.18}
                  blur={3}
                  duration={700}
                  autoplay={true}
                  autoplayDelay={3000}
                  loop={true}
                  showControls={false}
                  showIndicators={false}
                  onChange={(idx) => {
                    if (count > 0) {
                      const realIdx = ((idx % count) + count) % count;
                      setActiveIndex(realIdx);
                    }
                  }}
                />
              </div>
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
                unoptimized={!canOptimize(selectedAchievement.image)}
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
