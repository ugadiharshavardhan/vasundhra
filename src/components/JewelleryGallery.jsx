"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { GALLERY_PHOTOS } from "@/data/galleryPhotos";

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
    if (currentIndex > 0) {
      setSelectedPhoto(filteredPhotos[currentIndex - 1]);
    } else {
      setSelectedPhoto(filteredPhotos[filteredPhotos.length - 1]);
    }
  }, [currentIndex, filteredPhotos]);

  const handleNext = useCallback(() => {
    if (currentIndex < filteredPhotos.length - 1) {
      setSelectedPhoto(filteredPhotos[currentIndex + 1]);
    } else {
      setSelectedPhoto(filteredPhotos[0]);
    }
  }, [currentIndex, filteredPhotos]);

  // Keyboard navigation for Lightbox
  useEffect(() => {
    if (!selectedPhoto) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setSelectedPhoto(null);
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedPhoto, handlePrev, handleNext]);

  return (
    <section className="bg-paper py-16 sm:py-24">
      <div className="mx-auto max-w-[82rem] px-6 sm:px-10">
        
        {/* Gallery Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <p className="script text-earth tracking-[0.25em] text-xs uppercase mb-3">
            Maison Vasundhara Archives
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-ink leading-[1.12]">
            High Jewellery Gallery
          </h1>
          <p className="mt-5 text-sm sm:text-base text-ink/75 leading-relaxed font-serif">
            Each creation is an exploration of royal heritage — uncut polki diamonds, 
            handcrafted kundan settings, step-cut court stones, and architectural gold work 
            passed down through generations.
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-12">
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
                className={`script px-4 py-2 text-xs uppercase tracking-widest transition-all duration-200 border rounded-none ${
                  isActive
                    ? "bg-ink text-leaf border-ink shadow-sm"
                    : "bg-leaf/80 text-ink/70 border-ink/15 hover:border-earth hover:text-bark"
                }`}
              >
                <span>{category}</span>
                <span className="ml-1.5 opacity-60 text-[0.65rem]">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10">
          {filteredPhotos.map((photo, idx) => (
            <article
              key={photo.id}
              onClick={() => setSelectedPhoto(photo)}
              className="group cursor-pointer bg-leaf rounded-sm border border-earth/20 overflow-hidden shadow-sm hover:shadow-xl hover:border-earth/60 transition-all duration-300 flex flex-col"
            >
              {/* Photo Frame */}
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-tan/40">
                <Image
                  src={photo.src}
                  alt={photo.title}
                  fill
                  unoptimized
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  priority={idx < 6}
                />
                
                {/* Subtle Hover Gradient & Loupe Indicator */}
                <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-5 text-leaf">
                  <span className="script text-xs uppercase tracking-widest text-tan">
                    Inspect Piece ✦
                  </span>
                  <span className="script text-xs text-leaf/80">
                    Plate #{photo.id}
                  </span>
                </div>
              </div>

              {/* Caption */}
              <div className="p-5 flex items-baseline justify-between border-t border-earth/15 bg-leaf">
                <div>
                  <span className="script text-[0.65rem] text-earth uppercase tracking-widest block mb-1">
                    {photo.category}
                  </span>
                  <h2 className="font-display text-base sm:text-lg text-ink group-hover:text-bark transition-colors">
                    {photo.title}
                  </h2>
                </div>
                <span className="font-mono text-xs text-ink/35">
                  #{photo.id.padStart(2, "0")}
                </span>
              </div>
            </article>
          ))}
        </div>

        {/* Private Viewing CTA Footer */}
        <div className="mt-20 border-t border-ink/10 pt-12 text-center">
          <p className="script text-earth uppercase tracking-widest text-xs mb-3">
            Bespoke Consultation
          </p>
          <h3 className="font-display text-2xl sm:text-3xl text-ink">
            Experience these masterworks in person
          </h3>
          <p className="mt-3 max-w-lg mx-auto text-sm text-ink/70 leading-relaxed">
            Every piece in the gallery can be viewed at our salons in Hyderabad, Vijayawada, or Visakhapatnam.
          </p>
          <div className="mt-6">
            <Link
              href="/private-viewing"
              className="inline-flex items-center gap-2 bg-ink px-7 py-3.5 text-leaf text-xs font-medium tracking-widest uppercase hover:bg-bark transition-colors shadow-sm"
            >
              <span>✦ Request A Private Viewing</span>
              <span aria-hidden="true">⟶</span>
            </Link>
          </div>
        </div>

      </div>

      {/* Full-Screen Lightbox Modal */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 sm:p-8"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            className="relative max-w-5xl w-full max-h-[92vh] flex flex-col bg-paper rounded-sm overflow-hidden border border-earth/40 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Top Bar */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-ink/10 bg-leaf">
              <div>
                <span className="script text-earth text-xs tracking-widest uppercase">
                  {selectedPhoto.category} • #{selectedPhoto.id.padStart(2, "0")}
                </span>
                <h3 className="font-display text-lg sm:text-xl text-ink">
                  {selectedPhoto.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPhoto(null)}
                aria-label="Close Lightbox"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/20 text-ink/80 hover:bg-ink hover:text-leaf transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Modal Image Area */}
            <div className="relative flex-1 min-h-[50vh] sm:min-h-[65vh] bg-black/5 flex items-center justify-center overflow-hidden">
              <Image
                src={selectedPhoto.src}
                alt={selectedPhoto.title}
                fill
                unoptimized
                className="object-contain p-4"
              />

              {/* Prev / Next Nav Buttons */}
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous photograph"
                className="absolute left-4 top-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full bg-paper/85 text-ink hover:bg-ink hover:text-leaf border border-ink/15 shadow-lg transition-all"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next photograph"
                className="absolute right-4 top-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full bg-paper/85 text-ink hover:bg-ink hover:text-leaf border border-ink/15 shadow-lg transition-all"
              >
                ›
              </button>
            </div>

            {/* Modal Footer Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 bg-leaf border-t border-ink/10 text-xs">
              <p className="script text-ink/70">
                Photograph {currentIndex + 1} of {filteredPhotos.length} in {activeCategory}
              </p>
              <div className="flex items-center gap-3">
                <Link
                  href={`/private-viewing?piece=${encodeURIComponent(selectedPhoto.title)}`}
                  className="bg-ink px-5 py-2.5 text-leaf font-medium tracking-wider uppercase hover:bg-bark transition-colors shadow-sm"
                >
                  ✦ Inquire About This Piece
                </Link>
                <button
                  type="button"
                  onClick={() => setSelectedPhoto(null)}
                  className="border border-ink/20 px-4 py-2.5 text-ink/75 hover:border-earth hover:text-ink transition-colors"
                >
                  Close
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </section>
  );
}
