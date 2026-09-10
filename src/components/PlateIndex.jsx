"use client";

import { useEffect, useRef } from "react";

/* The index of plates, set under the book.
   ══════════════════════════════════════════════════════════════════════

   The book shows one spread at a time and gives no way to see what else is
   in it: to reach plate thirty you turned twenty-nine leaves. This is the
   contents page — every piece in the category chosen above, in the order it
   is bound, with what a buyer actually scans for on the right.

   Four things per row and no more: the plate number, the name, the metal,
   and the price. The full specification is one press away and putting any
   more of it here would turn a list you can scan into a table you have to
   read.

   Every plate, in a box of its own height. It used to show ten and grow
   by ten on "View more", and each press made the page taller — which, with
   the painting laid over the whole page, pulled the painting longer with
   it. Now the page is the same height whatever the shelf holds: the rows
   scroll inside the box, which stops half a row short so the cut edge
   says there is more, and fades at the foot so it does not end on a hard
   line across the painting.

   The box follows the book. Turning a leaf marks its row, and if that row
   is out of sight the box — only the box, never the page — scrolls to it.

   A row is a way of opening a plate, so each one is a button. It is not a
   link: nothing here changes the URL, and the thing it acts on is the book
   above it.

   ── the rows as sheets ──────────────────────────────────────────────
   The list used to be rules on the page: rows divided by hairlines,
   sharing the ground the page is printed on. Since the margins of these
   two pages are painted, that no longer held — a painting behind a run of
   hairlines reads as a painting behind a run of hairlines, and the type
   sat in it rather than on it.

   So each row is now its own sheet: `leaf`, the palette's raised paper,
   ruled with the same hairline it used to be divided by. Nothing new
   enters the palette, the list gains an edge the painting can stop
   against, and the chosen plate is a warmer sheet with a bar of earth
   down its left side rather than a tint that could be mistaken for hover.

   The chevron at the end is the only thing added to the row, and it is
   there because the sheet no longer looks like a list item: a raised
   sheet with no mark on it does not say that pressing it opens anything.
   It is drawn, not typed — a '›' is punctuation and screen readers say
   so. */

/* The foot of the box fades out rather than stopping on a cut. The list
   carries padding the same depth as the fade, so the last row can always
   be scrolled clear of it. */
const FOOT_FADE =
  "linear-gradient(to bottom, #000 0, #000 calc(100% - 2.5rem), transparent 100%)";

export function PlateIndex({ plates, currentId, onSelect }) {
  const boxRef = useRef(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!box || currentId == null) return;

    const row = box.querySelector(`[data-plate="${CSS.escape(String(currentId))}"]`);
    if (!row) return;

    // Kept clear of the faded foot, so a row is never "in view" under it.
    const top = row.offsetTop;
    const bottom = top + row.offsetHeight;
    const viewTop = box.scrollTop;
    const viewBottom = viewTop + box.clientHeight - 40;

    if (top < viewTop || bottom > viewBottom) {
      box.scrollTo({
        top: Math.max(0, top - 8),
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
    }
  }, [currentId, plates]);

  return (
    <div className="mx-auto mt-12 max-w-[72rem] px-4 sm:mt-16 sm:px-8 lg:mt-20 lg:px-10">
      <div className="flex items-baseline justify-between gap-6">
        <h3 className="stamp text-faint">Plates</h3>
        <p className="script figures text-faint">
          {plates.length} {plates.length === 1 ? "plate" : "plates"}
        </p>
      </div>

      {plates.length === 0 ? (
        <p className="prose-line mt-6 border-t border-hairline pt-6 text-soft">
          Nothing in this category yet.
        </p>
      ) : (
        /* Five rows and half of a sixth on a phone and a tablet. From lg
           the box takes 40vw, between 31rem and 48rem: the page is held to
           the painting's own proportion, so a wide screen is also a tall
           page, and the extra height goes to more rows rather than to
           empty parchment under them. The box is the scroller, so
           `relative` makes it the rows' offsetParent and the effect above
           can read their positions straight off it.

           It is not a tab stop of its own: every row in it is a button, and
           tabbing onto one scrolls it into view. Scrolling past either end
           carries on into the page, so on a phone a thumb on the list is
           never trapped in it. */
        <div
          ref={boxRef}
          style={{ maskImage: FOOT_FADE, WebkitMaskImage: FOOT_FADE }}
          className="relative mt-5 max-h-[30rem] overflow-y-auto pr-1.5 [scrollbar-color:var(--color-earth)_transparent] [scrollbar-width:thin] sm:max-h-[31rem] sm:pr-2.5 lg:max-h-[clamp(31rem,40vw,48rem)]"
        >
          <ol className="flex flex-col gap-1.5 pb-10">
            {plates.map((plate) => {
              const current = plate.id === currentId;

              return (
                <li key={plate.id} data-plate={plate.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(plate.id)}
                    aria-current={current ? "true" : undefined}
                    className={`group relative grid w-full grid-cols-[2.5rem_1fr_auto] items-center gap-x-4 border px-4 py-4 text-left transition-colors duration-200 sm:grid-cols-[3.5rem_1fr_auto] sm:gap-x-8 sm:px-6 sm:py-5 ${
                      current
                        ? "border-earth/35 bg-tan"
                        : "border-hairline bg-leaf hover:border-earth/25 hover:bg-tan/45"
                    }`}
                  >
                    {/* The mark on the chosen sheet. A bar rather than a
                        filled row: the row has to stay readable, and this is
                        the one place on the page where earth is spent. */}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-y-0 left-0 w-[3px] transition-opacity duration-200 ${
                        current ? "bg-earth opacity-100" : "opacity-0"
                      }`}
                    />

                    <span
                      className={`script figures transition-colors ${
                        current ? "text-earth" : "text-faint"
                      }`}
                    >
                      {plate.id}
                    </span>

                    <span className="min-w-0">
                      <span className="block text-title leading-tight text-earth transition-colors group-hover:text-bark">
                        {plate.title}
                      </span>
                      <span className="stamp mt-1.5 block text-faint">
                        {plate.goldQuality && plate.goldQuality !== "—"
                          ? `${plate.goldQuality} ${plate.metalType}`
                          : plate.metalType}
                      </span>
                    </span>

                    <svg
                      aria-hidden="true"
                      focusable="false"
                      viewBox="0 0 8 14"
                      className={`h-3.5 w-2 flex-none transition-colors ${
                        current ? "text-earth" : "text-faint group-hover:text-earth"
                      }`}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="1,1 7,7 1,13" />
                    </svg>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
}
