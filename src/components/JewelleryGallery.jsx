"use client";

import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { GalleryWall } from "@/components/GalleryWall";
import { formatPrice } from "@/data/jewelleryCatalogue";

/* The renovated Jewellery Gallery:
   Categories strictly: "all", "bridal", "occasion", "pret".
   - Left side of the hero displays the category selector.
   - Drifting wall on the right displays the images of the selected category.
   - Grid below displays ONLY the images related to the selected category.
   - Each image features a prominent "View piece" button that reveals price, 
     craftsmanship specifications, and enquiry actions in an archival modal. */

const ALL = "all";
const WALL_FADE_MS = 280;

const CATEGORY_TABS = [
  { id: "all", label: "All" },
  { id: "bridal", label: "Bridal" },
  { id: "occasion", label: "Occasion" },
  { id: "pret", label: "Pret" },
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
    metalType: plate.metalType || "Gold",
    goldQuality: plate.goldQuality || "22kt",
    grossWeightG: plate.grossWeightG,
    netWeightG: plate.netWeightG,
    stones: plate.stones || "Uncut Polki & Diamonds",
    spec: plate.spec || [
      ["Metal Type", plate.metalType || "Gold"],
      ["Gold Quality", plate.goldQuality || "22kt"],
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
        sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
        onLoad={() => setLoaded(true)}
        className={`object-cover object-center transition-all duration-700 ease-out group-hover:scale-105 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}

export function JewelleryGallery({ plates = [], initialCategory = "all" }) {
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
  const [wallCategory, setWallCategory] = useState(validInitial);
  const [wallShown, setWallShown] = useState(true);
  const swapTimer = useRef(null);

  // Selected piece for the "View Piece" modal
  const [selectedPiece, setSelectedPiece] = useState(null);

  // Category counts
  const categoryCounts = useMemo(() => {
    return {
      all: photos.length,
      bridal: photos.filter((p) => p.category === "bridal").length,
      occasion: photos.filter((p) => p.category === "occasion").length,
      pret: photos.filter((p) => p.category === "pret").length,
    };
  }, [photos]);

  const photosIn = useCallback(
    (id) => (id === ALL ? photos : photos.filter((photo) => photo.category === id)),
    [photos]
  );

  const filteredPhotos = useMemo(
    () => photosIn(activeCategory),
    [photosIn, activeCategory]
  );
  const wallPhotos = useMemo(
    () => photosIn(wallCategory),
    [photosIn, wallCategory]
  );

  const wallItems = useMemo(
    () => wallPhotos.map((photo) => ({ image: photo.thumb, title: photo.title, photo })),
    [wallPhotos]
  );

  const chooseCategory = useCallback(
    (id) => {
      if (id === activeCategory) return;
      setActiveCategory(id);
      clearTimeout(swapTimer.current);
      setWallShown(false);
      swapTimer.current = setTimeout(() => {
        setWallCategory(id);
        setWallShown(true);
      }, WALL_FADE_MS);
    },
    [activeCategory]
  );

  useEffect(() => () => clearTimeout(swapTimer.current), []);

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

  // Wall click also opens piece modal
  const handleWallSelect = useCallback(
    (item) => openPieceModal(item.photo),
    [openPieceModal]
  );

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
    <section className="bg-paper">
      {/* ── THE TOP SECTION / DRIFTING WALL ──────────────────────────────
          Left side part: Displays piece count, title, description, and
          the 4 categories (All, Bridal, Occasion, Pret).
          Right side part: The drifting wall showing images of that category. */}
      <div className="relative overflow-hidden lg:grid lg:grid-cols-[minmax(0,29rem)_minmax(0,1fr)] lg:items-center lg:pl-[max(2.5rem,calc((100vw-84rem)/2+2.5rem))]">
        <div className="relative z-10 px-4 pt-10 sm:px-8 sm:pt-14 md:pt-18 lg:px-0 lg:py-20">
          <p className="stamp text-faint">
            <span className="figures text-earth font-medium">{filteredPhotos.length}</span>{" "}
            {activeCategory === ALL
              ? "pieces in archive"
              : `pieces in ${activeCategory}`}
          </p>

          <h1 className="mt-3 font-title text-display font-medium text-earth leading-[1.04] sm:mt-4">
            The salon archive
          </h1>

          {/* ── CATEGORIES IN THE LEFT SIDE PART ──────────────────────── */}
          <div className="mt-6 sm:mt-8 border-t border-hairline/80 pt-5">
            <p className="stamp text-[11px] text-faint tracking-widest uppercase mb-3">
              Explore by category
            </p>
            <div
              role="group"
              aria-label="Choose a jewellery category"
              className="grid grid-cols-4 gap-1 sm:flex sm:flex-wrap sm:gap-2.5"
            >
              {CATEGORY_TABS.map((tab) => {
                const count = categoryCounts[tab.id] ?? 0;
                const isActive = activeCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => chooseCategory(tab.id)}
                    aria-pressed={isActive}
                    className={`script group relative flex items-center justify-center gap-1 px-1 py-1.5 sm:px-3.5 sm:py-1.5 text-[10.5px] sm:text-sm tracking-tight sm:tracking-wide transition-all duration-300 border text-center ${
                      isActive
                        ? "border-earth bg-earth text-paper shadow-sm"
                        : "border-hairline bg-paper/70 text-soft hover:border-earth/60 hover:text-ink"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`figures text-[9.5px] sm:text-[11px] transition-colors ${
                        isActive ? "text-paper/85 font-medium" : "text-faint group-hover:text-soft"
                      }`}
                    >
                      ({count})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div
          className={`relative mt-6 sm:mt-8 lg:mt-0 h-[22rem] transition-opacity duration-300 ease-out motion-reduce:transition-none sm:h-[32rem] lg:h-[min(84vh,50rem)] ${
            wallShown ? "opacity-100" : "opacity-0"
          }`}
        >
          <GalleryWall
            items={wallItems}
            onSelect={handleWallSelect}
            label={`${
              activeCategory === ALL
                ? "The salon archive"
                : `${activeCategory} collection`
            }, drifting. Click any piece to view details.`}
          />
        </div>
      </div>

      {/* ── THE ARCHIVE GRID (BELOW) ────────────────────────────────────
          2 items for each row on mobile, decreased size, button directly ON image */}
      <div
        id="archive"
        className="mx-auto max-w-[84rem] scroll-mt-[var(--header-h)] px-4 pb-16 pt-8 sm:px-8 sm:pb-20 md:pb-24 lg:px-10 lg:pb-32 lg:pt-14"
      >
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-hairline pb-4">
          <div>
            <h2 className="text-title leading-tight">Every piece, by kind</h2>
            <p className="mt-1.5 text-xs sm:text-sm text-soft">
              Viewing {filteredPhotos.length} {activeCategory === ALL ? "pieces across all collections" : `${activeCategory} pieces`}.
            </p>
          </div>

          {/* Secondary filter bar above the grid for effortless filtering */}
          <div className="flex flex-nowrap overflow-x-auto no-scrollbar items-center gap-2 sm:gap-3 py-1">
            {CATEGORY_TABS.map((tab) => {
              const isActive = activeCategory === tab.id;
              const count = categoryCounts[tab.id] ?? 0;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => chooseCategory(tab.id)}
                  aria-pressed={isActive}
                  className={`script shrink-0 whitespace-nowrap text-xs sm:text-sm pb-1 border-b transition-colors ${
                    isActive
                      ? "border-earth text-ink font-medium"
                      : "border-transparent text-soft hover:text-ink"
                  }`}
                >
                  {tab.label} <span className="figures text-[11px] text-faint">({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── PIECE GRID (2 per row, decreased size, button on image) ── */}
        {filteredPhotos.length === 0 ? (
          <div className="py-20 text-center">
            <p className="script text-soft">No pieces currently listed in this category.</p>
          </div>
        ) : (
          <ul className="mt-6 grid grid-cols-2 gap-x-2.5 gap-y-5 sm:mt-10 sm:grid-cols-2 sm:gap-x-5 sm:gap-y-8 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10">
            {filteredPhotos.map((photo) => (
              <li key={photo.key} className="group flex flex-col">
                {/* Image container with button directly ON the image */}
                <div className="relative aspect-[4/5] w-full overflow-hidden border border-hairline/70 bg-tan/20 transition-all duration-300 group-hover:border-earth/50 group-hover:shadow-sm">
                  <div
                    onClick={() => openPieceModal(photo)}
                    className="cursor-pointer relative h-full w-full"
                  >
                    <GridPhoto photo={photo} />
                  </div>

                  {/* Decreased size button directly ON the image */}
                  <div className="absolute inset-x-2 bottom-2 sm:inset-x-2.5 sm:bottom-2.5 z-10">
                    <button
                      type="button"
                      onClick={() => openPieceModal(photo)}
                      className="w-full border border-earth/80 bg-paper/95 py-1 px-1.5 sm:py-1.5 sm:px-2 text-center font-title text-[9px] sm:text-[11px] font-medium uppercase tracking-wider text-earth backdrop-blur-xs shadow-xs transition-all duration-300 hover:border-earth hover:bg-earth hover:text-paper active:scale-95"
                      aria-label={`View piece details for ${photo.title}`}
                    >
                      View piece
                    </button>
                  </div>
                </div>

                {/* Card information: title & price in compact typography */}
                <div className="mt-2 flex flex-col">
                  <span className="figures text-[10px] text-faint uppercase tracking-wider">
                    {photo.code}
                  </span>
                  <h3
                    onClick={() => openPieceModal(photo)}
                    className="cursor-pointer font-title text-xs sm:text-sm font-medium text-ink transition-colors hover:text-earth line-clamp-1"
                  >
                    {photo.title}
                  </h3>
                  {photo.formattedPrice && (
                    <span className="figures text-[11px] text-earth/90 font-medium mt-0.5 hidden sm:inline-block">
                      {photo.formattedPrice}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        {/* Bottom invitation */}
        <div className="mt-14 sm:mt-24 border-t border-hairline pt-10 sm:pt-14 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div>
            <h2 className="text-title leading-tight">
              Any of these can be seen in person
            </h2>
            <p className="prose-line mt-2 max-w-[50ch] text-soft text-sm sm:text-base">
              At our flagship salons in Hyderabad, Vijayawada or Visakhapatnam,
              under natural daylight with private consultation.
            </p>
          </div>
          <Link
            href="/private-viewing"
            className="rule-link script shrink-0 text-sm sm:text-base self-start sm:self-auto"
          >
            Book a private viewing →
          </Link>
        </div>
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
                <span className="text-hairline">|</span>
                <span className="figures text-xs text-faint">
                  {selectedPiece.code}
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
                <div className="relative aspect-[4/5] w-full max-h-[28rem] overflow-hidden">
                  <Image
                    src={selectedPiece.full}
                    alt={selectedPiece.alt}
                    fill
                    sizes="(min-width: 1024px) 45vw, 90vw"
                    className="object-contain"
                    priority
                  />
                </div>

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

                  {/* PRICE DISPLAY */}
                  <div className="mt-6 border border-hairline bg-tan/30 p-4 sm:p-5 rounded-sm">
                    <span className="stamp text-[11px] text-soft block uppercase tracking-wider">
                      Price Estimate
                    </span>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="font-title text-2xl sm:text-3xl font-medium text-earth">
                        {selectedPiece.formattedPrice || "Price on request"}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] font-description text-faint">
                      Includes BIS hallmark, diamond certification, and custom atelier sizing.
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

                {/* Modal CTAs */}
                <div className="mt-8 border-t border-hairline pt-5 flex flex-col sm:flex-row gap-2.5">
                  <Link
                    href={`/jewellery/${(selectedPiece.code || selectedPiece.id).toLowerCase()}`}
                    className="flex-1 border border-earth/70 bg-paper px-3 py-3 text-center text-xs font-title uppercase tracking-widest font-medium text-earth transition-colors hover:bg-earth hover:text-paper"
                  >
                    Details & Zoom
                  </Link>
                  <Link
                    href={`/private-viewing?piece=${encodeURIComponent(selectedPiece.title)}`}
                    className="flex-1 bg-earth px-3 py-3 text-center text-xs font-title uppercase tracking-widest font-medium text-paper transition-colors hover:bg-bark"
                  >
                    Book Viewing
                  </Link>
                  <a
                    href={`https://wa.me/917675898989?text=${encodeURIComponent(
                      `Hello Vasundhara Diamond Roof, I am inquiring about the ${selectedPiece.title} (${selectedPiece.code}) priced at ${selectedPiece.formattedPrice || "Price on request"}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 border border-earth/60 px-3 py-3 text-xs font-title uppercase tracking-widest font-medium text-earth transition-colors hover:bg-earth hover:text-paper"
                  >
                    <span>WhatsApp</span>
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
