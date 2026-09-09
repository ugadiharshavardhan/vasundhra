"use client";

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

   Ten at a time. Thirty-five rows in one run is a wall of type, and the
   whole point of the list is that it can be read at a glance; "View more"
   adds the next ten and keeps its place in the tab order, which a page of
   numbered links cannot.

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

const PAGE = 10;

export function PlateIndex({ plates, currentId, shown, onShowMore, onSelect }) {
  const visible = plates.slice(0, shown);
  const remaining = plates.length - visible.length;

  return (
    <div className="mx-auto mt-12 max-w-[72rem] px-4 sm:mt-16 sm:px-8 lg:mt-20 lg:px-10">
      <div className="flex items-baseline justify-between gap-6">
        <h3 className="stamp text-faint">Plates</h3>
        <p className="script figures text-faint">
          {visible.length} of {plates.length}
        </p>
      </div>

      {plates.length === 0 ? (
        <p className="prose-line mt-6 border-t border-hairline pt-6 text-soft">
          Nothing in this category yet.
        </p>
      ) : (
        <ol className="mt-5 flex flex-col gap-1.5">
          {visible.map((plate) => {
            const current = plate.id === currentId;

            return (
              <li key={plate.id}>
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
      )}

      {remaining > 0 && (
        /* Centred under the list, on the house mark. The list is centred
           on the page and the painting closes in behind it here, so a link
           hung on the left margin sat off in one corner of the picture. */
        <div className="mt-10 flex flex-col items-center gap-3">
          <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 120 12"
            className="h-2 w-24 text-earth/45"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          >
            <path d="M2 6h44M74 6h44" />
            <path d="M60 1.5 63.6 6 60 10.5 56.4 6Z" />
            <path d="M51 6h2.6M66.4 6H69" />
          </svg>

          <div className="flex flex-wrap items-baseline justify-center gap-x-4 gap-y-1">
            <button type="button" onClick={onShowMore} className="rule-link script">
              View more
            </button>
            <p className="script figures text-faint">
              {remaining} {remaining === 1 ? "plate" : "plates"} to come
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export { PAGE as PLATE_INDEX_PAGE };
