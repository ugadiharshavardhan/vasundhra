"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { whatsappHref } from "@/data/siteSettings";
import Image from "next/image";
import Link from "next/link";
import { JewelleryImageViewer } from "./JewelleryImageViewer";
import { canOptimize } from "@/lib/imageUrl";

const ALL = "all";
const PAGE_SIZE = 12;
const normalizeSearch = (text) => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

const CATEGORY_TABS = [
  { id: "all", label: "All Jewellery" },
  { id: "bridal", label: "Bridal" },
  { id: "pret", label: "Prêt" },
  { id: "occasion", label: "Occasion" },
];

const toPhoto = (plate) => {
  const price = plate.price_inr ? Number(plate.price_inr) : null;
  const formattedPrice =
    plate.formattedPrice ||
    (price
      ? new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 0,
        }).format(price)
      : null);

  return {
    key: String(plate.code || plate.id),
    id: plate.id || plate.plate_no,
    code: plate.code,
    title: plate.title,
    alt: plate.alt || plate.title,
    category: plate.category,
    categoryLabel:
      plate.categoryLabel ||
      (plate.category
        ? plate.category.charAt(0).toUpperCase() + plate.category.slice(1)
        : "Jewellery"),
    thumb: plate.thumb,
    full: plate.full,
    price_inr: price,
    formattedPrice: formattedPrice,
    metalType: plate.metalType || "On request",
    goldQuality: plate.goldQuality || "On request",
    grossWeightG: plate.grossWeightG,
    netWeightG: plate.netWeightG,
    stones: plate.stones || "On request",
    spec: plate.spec || [
      ["Metal Type", plate.metalType || "On request"],
      ["Gold Quality", plate.goldQuality || "On request"],
      [
        "Gross Weight",
        plate.grossWeightG
          ? `${Number(plate.grossWeightG).toFixed(2)} Grams`
          : "On request",
      ],
      [
        "Net Weight",
        plate.netWeightG
          ? `${Number(plate.netWeightG).toFixed(2)} Grams`
          : "On request",
      ],
      ["Stones", plate.stones || "Polki & Gems"],
    ],
  };
};

function GridPhoto({ photo }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden bg-tan/40">
      <Image
        src={photo.thumb}
        alt={photo.alt}
        fill
        loading="lazy"
        decoding="async"
        unoptimized={!canOptimize(photo.thumb)}
        sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
        onLoad={() => setLoaded(true)}
        className={`object-cover object-center transition-all duration-700 ease-out motion-safe:group-hover:scale-[1.025] ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
      {!loaded && (
        <div className="absolute inset-0 animate-pulse bg-tan/30" />
      )}
    </div>
  );
}

export function JewelleryGallery({ plates = [], initialCategory = "all", settings }) {
  const photos = useMemo(() => plates.map(toPhoto), [plates]);

  // Initial category validation
  const validInitial = useMemo(() => {
    const norm = String(initialCategory || "").toLowerCase().trim();
    if (["all", "bridal", "occasion", "pret"].includes(norm)) return norm;
    if (["bride", "groom", "engagement"].includes(norm)) return "bridal";
    if (["daily", "baby", "cocktail"].includes(norm)) return "pret";
    return ALL;
  }, [initialCategory]);

  const [activeCategory, setActiveCategory] = useState(validInitial);
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selectedPiece, setSelectedPiece] = useState(null);

  const matches = useMemo(() => {
    const words = normalizeSearch(query).split(/\s+/).filter(Boolean);
    return photos.filter((item) => {
      const text = normalizeSearch([item.title, item.code, item.categoryLabel, item.alt].join(" "));
      return words.every((word) => text.includes(word));
    });
  }, [photos, query]);
  const filteredPhotos = activeCategory === ALL ? matches : matches.filter((photo) => photo.category === activeCategory);
  const displayedPhotos = filteredPhotos.slice(0, visibleCount);
  const hasMore = visibleCount < filteredPhotos.length;

  function chooseCategory(id) {
    setActiveCategory(id);
    setVisibleCount(PAGE_SIZE);
  }

  const openPieceModal = useCallback((piece) => {
    setSelectedPiece(piece);
  }, []);

  const closePieceModal = useCallback(() => {
    setSelectedPiece(null);
  }, []);

  // Modal navigation within the filtered category
  const currentModalIndex = useMemo(() => {
    if (!selectedPiece) return -1;
    return filteredPhotos.findIndex((p) => p.key === selectedPiece.key);
  }, [selectedPiece, filteredPhotos]);

  const handlePrevPiece = useCallback(() => {
    if (currentModalIndex < 0 || filteredPhotos.length === 0) return;
    const prevIdx = (currentModalIndex - 1 + filteredPhotos.length) % filteredPhotos.length;
    setSelectedPiece(filteredPhotos[prevIdx]);
  }, [currentModalIndex, filteredPhotos]);

  const handleNextPiece = useCallback(() => {
    if (currentModalIndex < 0 || filteredPhotos.length === 0) return;
    const nextIdx = (currentModalIndex + 1) % filteredPhotos.length;
    setSelectedPiece(filteredPhotos[nextIdx]);
  }, [currentModalIndex, filteredPhotos]);

  // Keyboard navigation
  useEffect(() => {
    if (!selectedPiece) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") closePieceModal();
      if (e.key === "ArrowLeft") handlePrevPiece();
      if (e.key === "ArrowRight") handleNextPiece();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedPiece, closePieceModal, handlePrevPiece, handleNextPiece]);

  return (
    <section className="bg-paper" aria-labelledby="archive-heading">
      <div id="archive" className="mx-auto max-w-[84rem] px-4 pb-16 pt-10 sm:px-8 sm:pt-16 lg:px-10">
        <header className="border-b border-gold/45 pb-5">
          <p className="stamp text-bark">The collections</p>
          <h1 id="archive-heading" className="house-editorial-title mt-3">Jewellery, with you in mind.</h1>
          <p className="house-editorial-copy mt-4">Explore bridal, prêt and occasion jewellery. Follow a style you love, or discover something unexpected.</p>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div role="group" aria-label="Jewellery category" className="flex flex-wrap gap-2">
              {CATEGORY_TABS.map(({ id, label }) => (
                <button key={id} type="button" onClick={() => chooseCategory(id)} aria-pressed={activeCategory === id}
                  className={`script min-h-11 border px-3 text-xs transition-colors sm:px-4 ${activeCategory === id ? "border-earth bg-earth text-paper" : "border-gold/45 text-ink hover:border-earth"}`}>
                  {label}
                </button>
              ))}
            </div>
            <div role="search" aria-label="Jewellery catalogue" className="w-full sm:w-72">
              <label htmlFor="jewellery-search" className="sr-only">Search jewellery</label>
              <input id="jewellery-search" type="search" placeholder="Search jewellery" value={query}
                onChange={(event) => { setQuery(event.target.value); setVisibleCount(PAGE_SIZE); }}
                className="min-h-11 w-full rounded-none border border-gold/50 bg-leaf px-3 py-2 text-base text-ink" />
            </div>
          </div>
        </header>
        <p role="status" className="mt-4 text-sm text-ink/75">{filteredPhotos.length} {filteredPhotos.length === 1 ? "result" : "results"}</p>

        {/* ── PIECE GRID (2 items on mobile, 3 on tablet/desktop, button on image) ── */}
        {filteredPhotos.length === 0 ? (
          <div className="py-20 text-center">
            <p className="script text-soft">No jewellery matches your filters.</p>
          </div>
        ) : (
          <>
            <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-6 sm:mt-10 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-8 lg:gap-x-8 lg:gap-y-12">
              {displayedPhotos.map((photo) => (
                <li key={photo.key} className="group flex flex-col">
                  {/* Image container with button directly ON the image */}
                  <div className="jewel-light relative aspect-[4/5] w-full overflow-hidden border border-hairline/70 bg-tan/20 transition-all duration-300 group-hover:border-earth/50 group-hover:shadow-sm">
                    <div
                      onClick={() => openPieceModal(photo)}
                      className="cursor-pointer relative h-full w-full"
                    >
                      <GridPhoto photo={photo} />
                    </div>

                    {/* Clean button placed directly ON the image */}
                    <div className="absolute inset-x-1.5 bottom-1.5 sm:inset-x-2.5 sm:bottom-2.5 z-10">
                      <button
                        type="button"
                        onClick={() => openPieceModal(photo)}
                        className="w-full border border-earth/80 bg-paper/95 py-1.5 px-1.5 sm:py-1.5 sm:px-2 text-center font-title text-[9px] sm:text-[11px] font-medium uppercase tracking-wider text-earth backdrop-blur-xs shadow-xs transition-all duration-300 hover:border-earth hover:bg-earth hover:text-paper active:scale-95"
                        aria-label={`View details for ${photo.title}, ${photo.code || photo.id}`}
                      >
                        View details
                      </button>
                    </div>
                  </div>

                  {/* Card information: title */}
                  <div className="mt-2.5 flex flex-col">
                    <h3
                      onClick={() => openPieceModal(photo)}
                      className="cursor-pointer font-title text-xs sm:text-sm font-medium text-ink transition-colors hover:text-earth line-clamp-1"
                    >
                      {photo.title}
                    </h3>
                  </div>
                </li>
              ))}
            </ul>

            {hasMore && (
              <div className="mt-8 text-center">
                <button type="button" className="salon-text-link text-earth" onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}>
                  Discover more
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── PIECE DETAIL MODAL ("VIEW PIECE") ──────────────────────────
          Shows high-res photo, price, clear technical details, and inquiry actions */}
      {selectedPiece && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="piece-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 backdrop-blur-sm p-3 sm:p-6 lg:p-10"
          onClick={closePieceModal}
        >
          <div
            className="animate-fadeIn relative flex max-h-[92vh] w-full max-w-5xl flex-col bg-paper shadow-2xl border border-hairline overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Top Bar */}
            <div className="flex items-center justify-between border-b border-hairline bg-paper/95 px-5 py-3.5 sm:px-7 sm:py-4">
              <div className="flex items-center gap-3">
                <span className="stamp text-earth text-xs tracking-wider">
                  {selectedPiece.categoryLabel}
                </span>
              </div>
              <button
                type="button"
                onClick={closePieceModal}
                aria-label="Close dialog"
                className="script flex items-center gap-1.5 text-xs sm:text-sm text-soft transition-colors hover:text-ink"
              >
                <span>Close</span>
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Content: 2-column on desktop */}
            <div className="grid grid-cols-1 lg:grid-cols-12 overflow-y-auto max-h-[calc(92vh-8rem)]">
              {/* Left Column: Photograph with Navigation */}
              <div className="relative min-h-[18rem] sm:min-h-[26rem] lg:min-h-[32rem] lg:col-span-6 bg-tan/20 flex items-center justify-center p-4">
                <JewelleryImageViewer
                  key={selectedPiece.key}
                  mainImage={selectedPiece.full}
                  alt={selectedPiece.alt}
                  title={selectedPiece.title}
                />

                {/* Previous & Next buttons */}
                {filteredPhotos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrevPiece}
                      aria-label="Previous piece"
                      className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center border border-hairline bg-paper/90 text-soft shadow-sm transition-all hover:bg-earth hover:text-paper"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={handleNextPiece}
                      aria-label="Next piece"
                      className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center border border-hairline bg-paper/90 text-soft shadow-sm transition-all hover:bg-earth hover:text-paper"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </>
                )}
              </div>

              {/* Right Column: Piece Details & Price */}
              <div className="lg:col-span-6 flex flex-col justify-between p-6 sm:p-8">
                <div>
                  <h2
                    id="piece-modal-title"
                    className="text-2xl sm:text-3xl font-title font-medium text-earth leading-tight"
                  >
                    {selectedPiece.title}
                  </h2>

                  <p className="mt-2 text-xs sm:text-sm font-description text-soft leading-relaxed">
                    {selectedPiece.alt}
                  </p>

                  {/* ── 3rd Image Part: Atelier Assurance & Specifications (Hidden per request, preserved in code) ── */}
                  <div className="hidden" aria-hidden="true">
                    {/* ATELIER CRAFTSMANSHIP ASSURANCE */}
                    <div className="mt-6 border border-hairline bg-tan/30 p-4 sm:p-5 rounded-sm">
                      <span className="stamp text-[11px] text-soft block uppercase tracking-wider">
                        Atelier Assurance
                      </span>
                      <p className="mt-1 font-title text-base sm:text-lg font-medium text-earth">
                        Certified Master Jeweller Craftsmanship
                      </p>
                      <p className="mt-1 text-[11px] font-description text-faint">
                        Includes 100% BIS hallmark certification, diamond verification, and bespoke atelier fitting.
                      </p>
                    </div>

                    {/* CLEAR SPECIFICATIONS TABLE */}
                    <div className="mt-6 border-t border-hairline pt-5">
                      <h3 className="stamp text-xs text-ink uppercase tracking-wider mb-3">
                        Piece Specifications
                      </h3>
                      <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-4 gap-y-2.5 text-xs sm:text-sm">
                        <dt className="text-soft font-description">Metal Type</dt>
                        <dd className="text-ink font-description font-medium text-right">{selectedPiece.metalType}</dd>

                        <dt className="text-soft font-description">Gold Purity / Karat</dt>
                        <dd className="text-ink font-description font-medium text-right">{selectedPiece.goldQuality}</dd>

                        <dt className="text-soft font-description">Gross Weight</dt>
                        <dd className="text-ink font-description font-medium text-right">
                          {selectedPiece.grossWeightG
                            ? `${Number(selectedPiece.grossWeightG).toFixed(2)} Grams`
                            : "On request"}
                        </dd>

                        <dt className="text-soft font-description">Net Weight</dt>
                        <dd className="text-ink font-description font-medium text-right">
                          {selectedPiece.netWeightG
                            ? `${Number(selectedPiece.netWeightG).toFixed(2)} Grams`
                            : "On request"}
                        </dd>

                        <dt className="text-soft font-description">Stones & Settings</dt>
                        <dd className="text-ink font-description font-medium text-right">{selectedPiece.stones}</dd>
                      </dl>
                    </div>
                  </div>
                </div>

                {/* Modal CTAs */}
                <div className="mt-8 border-t border-hairline pt-5 flex flex-col gap-2.5">
                  <Link
                    href={`/jewellery/${(selectedPiece.code || selectedPiece.id).toLowerCase()}`}
                    className="flex-1 border border-earth/70 bg-paper px-3 py-3 text-center text-xs font-title uppercase tracking-widest font-medium text-earth transition-colors hover:bg-earth hover:text-paper"
                  >
                    View details
                  </Link>
                  <Link
                    href={`/private-viewing?piece=${encodeURIComponent(selectedPiece.title + " (" + (selectedPiece.code || selectedPiece.id) + ")")}`}
                    className="flex-1 bg-earth px-3 py-3 text-center text-xs font-title uppercase tracking-widest font-medium text-paper transition-colors hover:bg-bark"
                  >
                    Book an appointment
                  </Link>
                  <a
                    href={whatsappHref(settings || { whatsapp: "917675898989" },
                      `Hello Vasundhara Diamond Roof, I am inquiring about the ${selectedPiece.title} (${selectedPiece.code || selectedPiece.id}).`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 border border-earth/60 px-3 py-3 text-xs font-title uppercase tracking-widest font-medium text-earth transition-colors hover:bg-earth hover:text-paper"
                  >
                    <span>WhatsApp about this piece</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Modal Footer Strip */}
            <div className="flex items-center justify-between border-t border-hairline bg-paper/90 px-5 py-3 text-xs text-faint">
              <span className="figures">
                Piece {currentModalIndex + 1} of {filteredPhotos.length} in {activeCategory}
              </span>
              <span className="script text-soft hidden sm:inline">
                Use ← → arrow keys to browse pieces
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
