"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { GALLERY_PHOTOS } from "@/data/galleryPhotos";

/* The full salon archive as a filterable grid — the Gallery route.

   Every card is a web derivative, not one of the 28MB masters the page used
   to hand the browser: the grid loads the 760px copy and the lightbox the
   1600px one. See scripts/build-photo-derivatives.js. */

const CATEGORIES = [
  "All",
  "Necklaces",
  "Chokers",
  "Bridal",
  "Bangles",
  "Rings",
  "Earrings",
];

export function JewelleryGallery() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  const filteredPhotos = useMemo(() => {
    if (activeCategory === "All") return GALLERY_PHOTOS;
    return GALLERY_PHOTOS.filter(
      (photo) => photo.category.toLowerCase() === activeCategory.toLowerCase()
    );
  }, [activeCategory]);

  const currentIndex = useMemo(() => {
    if (!selectedPhoto) return -1;
    return filteredPhotos.findIndex((p) => p.id === selectedPhoto.id);
  }, [selectedPhoto, filteredPhotos]);

  const handlePrev = useCallback(() => {
    if (currentIndex < 0) return;
    const next = currentIndex > 0 ? currentIndex - 1 : filteredPhotos.length - 1;
    setSelectedPhoto(filteredPhotos[next]);
  }, [currentIndex, filteredPhotos]);

  const handleNext = useCallback(() => {
    if (currentIndex < 0) return;
    const next = currentIndex < filteredPhotos.length - 1 ? currentIndex + 1 : 0;
    setSelectedPhoto(filteredPhotos[next]);
  }, [currentIndex, filteredPhotos]);

  useEffect(() => {
    if (!selectedPhoto) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setSelectedPhoto(null);
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedPhoto, handlePrev, handleNext]);

  return (
    <section className="bg-paper">
      <div className="mx-auto max-w-[84rem] px-4 py-12 sm:px-8 sm:py-16 md:py-20 lg:py-28 lg:px-10">
        <div className="max-w-[46rem]">
          <h1 className="text-display leading-[1.04]">The salon archive</h1>
          <p className="line-clamp-2 prose-line mt-4 sm:mt-6 max-w-[56ch] text-soft">
            Uncut polki, kundan settings, step-cut court stones and gold worked
            by hand — photographed as the pieces left the workshop.
          </p>
        </div>

        <div className="mt-8 sm:mt-12 flex flex-wrap items-center gap-x-5 gap-y-2.5 sm:gap-x-7 sm:gap-y-3 border-y border-hairline py-3.5 sm:py-4">
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            const count =
              category === "All"
                ? GALLERY_PHOTOS.length
                : GALLERY_PHOTOS.filter(
                    (p) => p.category.toLowerCase() === category.toLowerCase()
                  ).length;

            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                aria-pressed={isActive}
                className={`script border-b pb-0.5 transition-colors ${
                  isActive
                    ? "border-earth text-ink"
                    : "border-transparent text-soft hover:text-ink"
                }`}
              >
                {category}{" "}
                <span className="figures text-faint">{count}</span>
              </button>
            );
          })}
        </div>

        <ul className="mt-8 sm:mt-14 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
          {filteredPhotos.map((photo, idx) => (
            <li key={photo.id}>
              <button
                type="button"
                onClick={() => setSelectedPhoto(photo)}
                className="group block w-full text-left"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-tan">
                  <Image
                    src={photo.thumb}
                    alt={photo.title}
                    fill
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
                    className="object-cover object-center"
                    priority={idx < 3}
                  />
                </div>

                <div className="mt-3 sm:mt-4 flex items-baseline justify-between gap-4 border-t border-hairline pt-3">
                  <span className="script text-earth transition-colors group-hover:text-bark">
                    {photo.title}
                  </span>
                  <span className="script figures shrink-0 text-faint">
                    {photo.category}
                  </span>
                </div>
              </button>
            </li>
          ))}
        </ul>

        <div className="mt-12 sm:mt-20 border-t border-hairline pt-8 sm:pt-12">
          <h2 className="max-w-[22ch] text-title leading-tight">
            Any of these can be seen in person
          </h2>
          <p className="line-clamp-2 prose-line mt-4 max-w-[52ch] text-soft">
            At the salons in Hyderabad, Vijayawada or Visakhapatnam, under
            daylight rather than a display lamp.
          </p>
          <Link href="/private-viewing" className="rule-link script mt-6 sm:mt-8">
            Book a private viewing
          </Link>
        </div>
      </div>

      {selectedPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedPhoto.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/90 p-4 sm:p-8"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            className="animate-fadeIn relative flex max-h-[92vh] w-full max-w-5xl flex-col bg-paper"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-baseline justify-between gap-6 border-b border-hairline px-6 py-4">
              <div>
                <h3 className="text-title leading-tight">{selectedPhoto.title}</h3>
                <p className="script mt-1 text-faint">{selectedPhoto.category}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPhoto(null)}
                aria-label="Close"
                className="script shrink-0 text-soft transition-colors hover:text-ink"
              >
                Close
              </button>
            </div>

            <div className="relative min-h-[50vh] flex-1 sm:min-h-[62vh]">
              <Image
                src={selectedPhoto.full}
                alt={selectedPhoto.title}
                fill
                sizes="90vw"
                className="object-contain"
              />

              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous photograph"
                className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-hairline bg-paper/90 text-soft transition-colors hover:text-ink"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.25}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next photograph"
                className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-hairline bg-paper/90 text-soft transition-colors hover:text-ink"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.25}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            <div className="flex flex-col items-center justify-between gap-4 border-t border-hairline px-6 py-4 sm:flex-row">
              <p className="script figures text-faint">
                {currentIndex + 1} of {filteredPhotos.length} in {activeCategory}
              </p>
              <Link
                href={`/private-viewing?piece=${encodeURIComponent(selectedPhoto.title)}`}
                className="rule-link script"
              >
                Ask about this piece
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
