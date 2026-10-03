import Link from "next/link";
import { getNews } from "@/lib/news";
import { Arrow, FeaturedStory, StoryCard, categoryHref, isUpcoming } from "./NewsParts";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "News and exhibitions",
  description:
    "Exhibitions, salon viewings and new work from the house, announced here first.",
};

/* The newsroom.
   ══════════════════════════════════════════════════════════════════════

   Where the house announces its exhibitions and salon viewings ahead of
   time, and writes up the work behind them. It is set as a journal, on
   plain paper: a masthead with the categories under it, the newest story
   laid wide, then the rest three to a row. Each opens its own article at
   /news/[slug].

   The categories and the pages are addresses (/news?category=Exhibition,
   &page=2), so the back button, a shared link and a reload all land on the
   same view. The first page leads on one story and follows with six; later
   pages are nine in the grid. */

const FIRST_PAGE = 6;
const PER_PAGE = 9;

/* The dashboard's categories, in its own order; any other the list holds
   follows them. */
const KNOWN_CATEGORIES = ["Exhibition", "Bridal Atelier", "Atelier Journal", "Heritage", "Announcement"];

const pageHref = (category, n) => {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (n > 1) params.set("page", String(n));
  const query = params.toString();
  return `/news${query ? `?${query}` : ""}#stories`;
};

export default async function NewsPage({ searchParams }) {
  const { page, category: rawCategory } = await searchParams;
  const all = await getNews();

  const present = new Set(all.map((entry) => entry.category).filter(Boolean));
  const categories = [
    ...KNOWN_CATEGORIES.filter((c) => present.has(c)),
    ...[...present].filter((c) => !KNOWN_CATEGORIES.includes(c)),
  ];
  const category = categories.includes(rawCategory) ? rawCategory : null;
  const entries = category ? all.filter((entry) => entry.category === category) : all;

  /* Page 1 holds the lead and six more; every page after it, nine. */
  const pages =
    entries.length <= FIRST_PAGE + 1
      ? 1
      : 1 + Math.ceil((entries.length - FIRST_PAGE - 1) / PER_PAGE);
  const current = Math.min(Math.max(Number.parseInt(page, 10) || 1, 1), pages);
  const lead = current === 1 ? entries[0] : null;
  const start = current === 1 ? 1 : FIRST_PAGE + 1 + (current - 2) * PER_PAGE;
  const grid = entries.slice(start, start + (current === 1 ? FIRST_PAGE : PER_PAGE));
  const upcoming = all.filter(isUpcoming).length;

  return (
    <main className="bg-paper">
      {/* ── the masthead ───────────────────────────────────────────────── */}
      <header className="border-b border-hairline">
        <div className="mx-auto max-w-[84rem] px-4 pt-12 sm:px-8 sm:pt-16 md:pt-20 lg:px-10 lg:pt-24">
          <p className="stamp text-faint">
            The journal
            {upcoming > 0 && (
              <span className="ml-3 text-earth">
                <span className="figures">{upcoming}</span> upcoming
              </span>
            )}
          </p>
          <h1 className="mt-3 text-display leading-[1.04] sm:mt-4">News and exhibitions</h1>
          <p className="line-clamp-2 prose-line mt-4 max-w-[56ch] text-soft sm:mt-5">
            Exhibitions, salon viewings and new work from the house, announced
            here before they open.
          </p>

          {/* The categories, as a row of tabs on the masthead's foot. On a
              phone the row scrolls sideways rather than wrapping. */}
          <nav
            aria-label="News categories"
            className="-mx-4 mt-8 overflow-x-auto overflow-y-hidden px-4 no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:mt-10 sm:px-0"
          >
            <ul className="flex min-w-max gap-6 sm:gap-8">
              {[null, ...categories].map((c) => {
                const active = c === category;
                return (
                  <li key={c ?? "all"}>
                    <Link
                      href={categoryHref(c)}
                      aria-current={active ? "page" : undefined}
                      className={`script -mb-px block border-b-2 pb-3.5 transition-colors ${
                        active
                          ? "border-earth text-ink"
                          : "border-transparent text-soft hover:border-hairline hover:text-ink"
                      }`}
                    >
                      {c ?? "All stories"}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </header>

      <section
        id="stories"
        aria-label={category ? `${category} stories` : "All stories"}
        className="mx-auto max-w-[84rem] scroll-mt-[var(--header-h)] px-4 py-10 sm:px-8 sm:py-14 lg:px-10 lg:py-16"
      >
        {entries.length === 0 ? (
          <div className="py-16 text-center">
            <h2 className="text-title">Nothing published yet</h2>
            <p className="line-clamp-2 prose-line mx-auto mt-3 max-w-[46ch] text-soft">
              The first stories are being written. In the meantime, the work
              itself is on the jewellery and gallery pages.
            </p>
          </div>
        ) : (
          <>
            {lead && <FeaturedStory entry={lead} />}

            {grid.length > 0 && (
              <>
                {lead && (
                  <div className="mb-8 mt-12 flex items-baseline justify-between gap-4 border-t border-hairline pt-6 sm:mt-16 sm:pt-8">
                    <h2 className="text-title">Latest stories</h2>
                    <p className="script figures text-faint">
                      {entries.length} {entries.length === 1 ? "story" : "stories"}
                    </p>
                  </div>
                )}

                <ul className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-10 lg:gap-y-14">
                  {grid.map((entry) => (
                    <li key={entry.id || entry.slug}>
                      <StoryCard entry={entry} headingLevel={lead ? "h3" : "h2"} />
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        )}

        {pages > 1 && (
          <nav
            aria-label="Story pages"
            className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-8 sm:mt-16"
          >
            {current > 1 ? (
              <Link
                href={pageHref(category, current - 1)}
                className="script group inline-flex items-center gap-2 text-earth transition-colors hover:text-bark"
              >
                <Arrow className="-scale-x-100 transition-transform duration-300 group-hover:-translate-x-1 motion-reduce:transition-none" />
                Newer stories
              </Link>
            ) : (
              <span />
            )}

            <ol className="flex items-center gap-1">
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <li key={n}>
                  <Link
                    href={pageHref(category, n)}
                    aria-current={n === current ? "page" : undefined}
                    className={`script figures flex h-9 w-9 items-center justify-center border transition-colors ${
                      n === current
                        ? "border-earth bg-earth text-paper"
                        : "border-transparent text-soft hover:border-hairline hover:text-ink"
                    }`}
                  >
                    {n}
                  </Link>
                </li>
              ))}
            </ol>

            {current < pages ? (
              <Link
                href={pageHref(category, current + 1)}
                className="script group inline-flex items-center gap-2 text-earth transition-colors hover:text-bark"
              >
                Older stories
                <Arrow className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none" />
              </Link>
            ) : (
              <span />
            )}
          </nav>
        )}
      </section>

      {/* ── the invitation ─────────────────────────────────────────────────
          What an announcement is for: to bring someone to see the work. */}
      <section aria-labelledby="visit-heading" className="border-t border-hairline bg-tan/45">
        <div className="mx-auto flex max-w-[84rem] flex-col gap-6 px-4 py-12 sm:px-8 sm:py-14 md:flex-row md:items-center md:justify-between lg:px-10">
          <div>
            <h2 id="visit-heading" className="text-title">
              See the work before the exhibition opens
            </h2>
            <p className="line-clamp-2 prose-line mt-2 max-w-[52ch] text-soft">
              Every piece in these stories can be seen at our salons in Hyderabad,
              Vijayawada and Visakhapatnam, by appointment.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link
              href="/private-viewing"
              className="script group inline-flex items-center gap-2 border border-earth bg-earth px-5 py-2.5 text-paper transition-colors duration-300 hover:bg-bark sm:px-7 sm:py-3"
            >
              Book a private viewing
              <Arrow className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none" />
            </Link>
            <Link href="/contact" className="rule-link script text-earth hover:text-bark">
              Contact the house
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
