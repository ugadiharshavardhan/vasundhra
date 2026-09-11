"use client";

import {
  useState,
  useMemo,
  useEffect,
  useCallback,
  useRef,
  useSyncExternalStore,
} from "react";
import Image from "next/image";
import Link from "next/link";
import DriftWall from "@/components/DriftWall";

/* The full salon archive — the Gallery route.

   It opens on the archive as a drifting wall (DriftWall, from React Bits):
   the photographs in columns sliding past each other in perspective, beside
   the title. A photograph lifts when the pointer finds it, its column stops
   under it, and pressing it opens it whole. Under the wall the same archive
   is a still grid — the way to go through it piece by piece, and the way in
   for anyone who has asked for less motion, for whom the wall stands still.

   The pieces are the catalogue's, and so are the categories: Occasion,
   Daily, Baby and Cocktail under Jewellery; Bride, Groom and Engagement under
   Wedding. The categories are chosen above the grid, and the choice drives
   both the grid and the wall, which fades across to the new set rather than
   cutting to it. The title beside the wall carries no filter of its own. */

const ALL = "all";

/* The wall in the site's own colours: the tiles rest a little sunk into the
   parchment, washed with it, and come up to full colour when lifted. */
const WALL_STYLE = {
  gap: 16,
  radius: 2,
  tilt: 16,
  turn: -14,
  perspective: 1200,
  depth: 120,
  speed: 30,
  variance: 0.45,
  parallax: 0.5,
  lift: 56,
  dim: 0.9,
  overlayColor: "#efe4d2",
  overlayOpacity: 0.22,
  tileColor: "#e8decb",
  shadowColor: "rgba(43, 39, 33, 0.5)",
  focusColor: "#9a6a3e",
};

/* The wall's own mask fades it towards its top and its middle, which on
   the component's dark demo ground reads as depth; here it left a hard
   edge on the left, against the title, and at the foot. This one lets all
   four sides dissolve into the paper instead. */
const WALL_MASK =
  "linear-gradient(to right, transparent 0%, #000 16%, #000 92%, transparent 100%), linear-gradient(to bottom, transparent 0%, #000 14%, #000 80%, transparent 100%)";
const WALL_EDGES = { maskImage: WALL_MASK, WebkitMaskImage: WALL_MASK };

/* How long the wall takes to fade out before it is handed the new set. */
const WALL_FADE_MS = 280;

/* Tile size by screen: portrait, like the photographs, and smaller on a
   phone so three columns still show across it. */
const TILE_PHONE = { tileWidth: 124, tileHeight: 164 };
const TILE_WIDE = { tileWidth: 172, tileHeight: 228 };

const PHONE_QUERY = "(max-width: 639px)";
const subscribePhone = (onChange) => {
  const mq = window.matchMedia(PHONE_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};
const readPhone = () => window.matchMedia(PHONE_QUERY).matches;
const readPhoneOnServer = () => false;

function usePhoneWidth() {
  return useSyncExternalStore(subscribePhone, readPhone, readPhoneOnServer);
}

/* Under its group's heading "Occasion jewellery" only needs to say
   "Occasion". */
const shortLabel = (label) => label.replace(/\s+jewellery$/i, "");

const toPhoto = (plate) => ({
  key: String(plate.code || plate.id),
  title: plate.title,
  alt: plate.alt || plate.title,
  category: plate.category,
  categoryLabel: plate.categoryLabel,
  thumb: plate.thumb,
  full: plate.full,
});

function CategoryFilter({ groups, total, active, onChange, className = "" }) {
  const button = (id, label, count) => {
    const isActive = active === id;
    return (
      <button
        key={id}
        type="button"
        onClick={() => onChange(id)}
        aria-pressed={isActive}
        className={`script border-b pb-0.5 transition-colors ${
          isActive
            ? "border-earth text-ink"
            : "border-transparent text-soft hover:text-ink"
        }`}
      >
        {label} <span className="figures text-faint">{count}</span>
      </button>
    );
  };

  return (
    <div role="group" aria-label="Choose a category" className={`flex flex-col gap-2.5 sm:gap-3 ${className}`}>
      <div className="flex items-baseline gap-x-5">
        <span className="stamp w-[5.75rem] shrink-0 text-faint">Every piece</span>
        {button(ALL, "All", total)}
      </div>
      {groups.map((group) => (
        <div key={group.id} className="flex items-baseline gap-x-5">
          <span className="stamp w-[5.75rem] shrink-0 text-faint">{group.label}</span>
          <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2 sm:gap-x-6">
            {group.categories.map((category) =>
              button(category.id, shortLabel(category.label), category.count)
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export function JewelleryGallery({ plates = [], groups = [] }) {
  const photos = useMemo(() => plates.map(toPhoto), [plates]);

  const [activeCategory, setActiveCategory] = useState(ALL);
  /* The wall follows the choice a beat behind, so it can fade out on the
     old set and back in on the new one. */
  const [wallCategory, setWallCategory] = useState(ALL);
  const [wallShown, setWallShown] = useState(true);
  const swapTimer = useRef(null);

  /* The lightbox steps through the set it was opened from: the filtered
     grid, or whatever the wall is showing. */
  const [lightbox, setLightbox] = useState(null);
  const phone = usePhoneWidth();

  const labelFor = useCallback(
    (id) => {
      if (id === ALL) return "the archive";
      for (const group of groups) {
        const category = group.categories.find((c) => c.id === id);
        if (category) return category.label;
      }
      return id;
    },
    [groups]
  );

  const photosIn = useCallback(
    (id) => (id === ALL ? photos : photos.filter((photo) => photo.category === id)),
    [photos]
  );

  const filteredPhotos = useMemo(() => photosIn(activeCategory), [photosIn, activeCategory]);
  const wallPhotos = useMemo(() => photosIn(wallCategory), [photosIn, wallCategory]);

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

  const openPhoto = useCallback((set, photo, setLabel) => {
    const index = set.findIndex((p) => p.key === photo.key);
    if (index >= 0) setLightbox({ photos: set, index, setLabel });
  }, []);

  const closePhoto = useCallback(() => setLightbox(null), []);

  const selectedPhoto = lightbox ? lightbox.photos[lightbox.index] : null;

  const handlePrev = useCallback(() => {
    setLightbox((lb) =>
      lb && { ...lb, index: (lb.index - 1 + lb.photos.length) % lb.photos.length }
    );
  }, []);

  const handleNext = useCallback(() => {
    setLightbox((lb) => lb && { ...lb, index: (lb.index + 1) % lb.photos.length });
  }, []);

  const handleWallSelect = useCallback(
    (item) => openPhoto(wallPhotos, item.photo, labelFor(wallCategory)),
    [openPhoto, wallPhotos, labelFor, wallCategory]
  );

  useEffect(() => {
    if (!selectedPhoto) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") closePhoto();
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedPhoto, closePhoto, handlePrev, handleNext]);

  return (
    <section className="bg-paper">
      {/* ── the wall ─────────────────────────────────────────────────────
          The title keeps to the page's own left margin; the wall takes the
          rest of the width and runs on to the right edge of the screen,
          its sides and top dissolving into the paper. On a phone the title
          sits over it and the wall runs across the full width under it. */}
      <div className="relative overflow-hidden lg:grid lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-center lg:pl-[max(2.5rem,calc((100vw-84rem)/2+2.5rem))]">
        <div className="relative z-10 px-4 pt-12 sm:px-8 sm:pt-16 md:pt-20 lg:px-0 lg:py-24">
          <p className="stamp text-faint">
            <span className="figures">{photos.length}</span> pieces
          </p>
          <h1 className="mt-3 text-display leading-[1.04] sm:mt-4">The salon archive</h1>
          <p className="line-clamp-2 prose-line mt-4 max-w-[40ch] text-soft sm:mt-6">
            Uncut polki, kundan settings, step-cut court stones and gold worked
            by hand, photographed as the pieces left the workshop.
          </p>

          <a href="#archive" className="rule-link script mt-6 sm:mt-8">
            Browse every photograph
          </a>
        </div>

        <div
          className={`relative h-[24rem] transition-opacity duration-300 ease-out motion-reduce:transition-none sm:h-[32rem] lg:h-[min(86vh,52rem)] ${
            wallShown ? "opacity-100" : "opacity-0"
          }`}
        >
          <DriftWall
            items={wallItems}
            columns="auto"
            {...WALL_STYLE}
            {...(phone ? TILE_PHONE : TILE_WIDE)}
            onSelect={handleWallSelect}
            style={WALL_EDGES}
            label={`${
              wallCategory === ALL ? "The salon archive" : labelFor(wallCategory)
            }, drifting. Press a photograph to open it.`}
          />
        </div>
      </div>

      <div
        id="archive"
        className="mx-auto max-w-[84rem] scroll-mt-[var(--header-h)] px-4 pb-12 pt-6 sm:px-8 sm:pb-16 md:pb-20 lg:px-10 lg:pb-28 lg:pt-10"
      >
        <h2 className="text-title leading-tight">Every piece, by kind</h2>

        <CategoryFilter
          groups={groups}
          total={photos.length}
          active={activeCategory}
          onChange={chooseCategory}
          className="mt-5 border-y border-hairline py-3.5 sm:mt-6 sm:py-4"
        />

        <ul className="mt-8 sm:mt-14 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
          {filteredPhotos.map((photo) => (
            <li key={photo.key}>
              <button
                type="button"
                onClick={() => openPhoto(filteredPhotos, photo, labelFor(activeCategory))}
                className="group block w-full text-left"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-tan">
                  <Image
                    src={photo.thumb}
                    alt={photo.alt}
                    fill
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
                    className="object-cover object-center"
                  />
                </div>

                <div className="mt-3 sm:mt-4 flex items-baseline justify-between gap-4 border-t border-hairline pt-3">
                  <span className="script text-earth transition-colors group-hover:text-bark">
                    {photo.title}
                  </span>
                  <span className="script figures shrink-0 text-faint">
                    {photo.categoryLabel}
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
          onClick={closePhoto}
        >
          <div
            className="animate-fadeIn relative flex max-h-[92vh] w-full max-w-5xl flex-col bg-paper"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-baseline justify-between gap-6 border-b border-hairline px-6 py-4">
              <div>
                <h3 className="text-title leading-tight">{selectedPhoto.title}</h3>
                <p className="script mt-1 text-faint">{selectedPhoto.categoryLabel}</p>
              </div>
              <button
                type="button"
                onClick={closePhoto}
                aria-label="Close"
                className="script shrink-0 text-soft transition-colors hover:text-ink"
              >
                Close
              </button>
            </div>

            <div className="relative min-h-[50vh] flex-1 sm:min-h-[62vh]">
              <Image
                src={selectedPhoto.full}
                alt={selectedPhoto.alt}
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
                {lightbox.index + 1} of {lightbox.photos.length} in {lightbox.setLabel}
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
