"use client";

/* The categories the shop sells under, above the book.

   These are tabs, not links: pressing one re-binds the book below rather than
   navigating, so the visitor keeps their place on the page. The count on each
   is what makes the row worth reading before it is pressed — "Baby jewellery
   5" tells you whether it is worth opening, and a tab that opens an empty
   book never appears here because the page drops empty categories first.

   `All` is first and is not one of the shop's categories; it is the whole
   heading, which is what the book is bound as by default.

   The row is centred and each tab is a box. The chosen one is filled rather
   than ruled: a 2px line above a word is the weakest mark on a page this
   pale, and on a phone — where the row wraps to two or three lines — it was
   read as a divider between rows rather than as the state of one tab. A
   filled box cannot be misread at any width. */
export function CategoryTabs({ categories, active, onSelect, total, label }) {
  const tabs = [{ id: "all", label: "All", count: total }, ...categories];

  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap items-stretch justify-center gap-2 sm:gap-3">
        {tabs.map((tab) => {
          const current = tab.id === active;
          return (
            <li key={tab.id}>
              <button
                type="button"
                onClick={() => onSelect(tab.id)}
                aria-current={current ? "true" : undefined}
                className={`flex h-full items-baseline justify-center gap-1.5 sm:gap-2 border px-3 py-1.5 sm:px-6 sm:py-3.5 text-center transition-colors duration-200 ${
                  current
                    ? "border-earth bg-earth text-paper"
                    : "border-hairline text-soft hover:border-earth/50 hover:text-ink"
                }`}
              >
                <span className="text-xs sm:text-[1.15rem] leading-none">
                  {tab.label}
                </span>
                <span
                  className={`script figures text-[0.65rem] sm:text-xs transition-colors ${
                    current ? "text-paper/70" : "text-faint"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
