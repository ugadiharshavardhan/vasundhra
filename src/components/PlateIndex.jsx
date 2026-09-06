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
   above it. */

const PAGE = 10;

export function PlateIndex({ plates, currentId, shown, onShowMore, onSelect }) {
  const visible = plates.slice(0, shown);
  const remaining = plates.length - visible.length;

  return (
    <div className="mx-auto mt-16 max-w-[84rem] px-6 sm:px-10 lg:mt-20">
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
        <ol className="mt-5 border-t border-hairline">
          {visible.map((plate) => {
            const current = plate.id === currentId;

            return (
              <li key={plate.id} className="border-b border-hairline">
                <button
                  type="button"
                  onClick={() => onSelect(plate.id)}
                  aria-current={current ? "true" : undefined}
                  className={`group grid w-full grid-cols-[2.5rem_1fr] items-baseline gap-x-4 gap-y-1 px-3 py-4 text-left transition-colors sm:grid-cols-[3.5rem_1fr_auto] sm:gap-x-8 sm:px-5 ${
                    current ? "bg-leaf" : "hover:bg-leaf/70"
                  }`}
                >
                  <span
                    className={`script figures transition-colors ${
                      current ? "text-earth" : "text-faint"
                    }`}
                  >
                    {plate.id}
                  </span>

                  <span className="min-w-0">
                    {/* Every title is ink. A contents page whose unselected
                        rows are set in the soft tint reads as a list of
                        things that are switched off; the band and the
                        accented number say which one you are on. */}
                    <span className="block text-title leading-tight text-ink transition-colors group-hover:text-bark">
                      {plate.title}
                    </span>
                    <span className="stamp mt-1.5 block text-faint">
                      {plate.goldQuality && plate.goldQuality !== "—"
                        ? `${plate.goldQuality} ${plate.metalType}`
                        : plate.metalType}
                    </span>
                  </span>

                  {/* On a phone the price drops under the title rather than
                      fighting it for the same line — a 40ch title and a
                      rupee figure do not share 320px. */}
                  <span className="figures col-start-2 text-title text-earth sm:col-start-3 sm:justify-self-end">
                    {plate.formattedPrice ?? "On request"}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      )}

      {remaining > 0 && (
        <div className="mt-8 flex items-baseline gap-8">
          <button type="button" onClick={onShowMore} className="rule-link script">
            View more
          </button>
          <p className="script figures text-faint">
            {remaining} {remaining === 1 ? "plate" : "plates"} to come
          </p>
        </div>
      )}
    </div>
  );
}

export { PAGE as PLATE_INDEX_PAGE };
