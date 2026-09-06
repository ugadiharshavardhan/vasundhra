"use client";

/* The categories the shop sells under, above the book.

   These are tabs, not links: pressing one re-binds the book below rather than
   navigating, so the visitor keeps their place on the page. The count on each
   is what makes the row worth reading before it is pressed — "Baby jewellery
   5" tells you whether it is worth opening, and a tab that opens an empty
   book never appears here because the page drops empty categories first.

   `All` is first and is not one of the shop's categories; it is the whole
   heading, which is what the book is bound as by default. */
export function CategoryTabs({ categories, active, onSelect, total, label }) {
  const tabs = [{ id: "all", label: "All", count: total }, ...categories];

  return (
    <nav aria-label={label} className="border-y border-hairline">
      <ul className="flex flex-wrap items-center gap-x-8 gap-y-1 sm:gap-x-10">
        {tabs.map((tab) => {
          const current = tab.id === active;
          return (
            <li key={tab.id}>
              <button
                type="button"
                onClick={() => onSelect(tab.id)}
                aria-current={current ? "true" : undefined}
                className={`group flex items-baseline gap-2 border-t-2 py-4 text-left transition-colors ${
                  current
                    ? "border-earth text-ink"
                    : "border-transparent text-soft hover:text-ink"
                }`}
              >
                <span className="text-title leading-none">{tab.label}</span>
                <span
                  className={`script figures transition-colors ${
                    current ? "text-earth" : "text-faint"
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
