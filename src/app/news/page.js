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
  const category = ["Exhibition", "stories", "upcoming"].includes(rawCategory) || categories.includes(rawCategory) ? rawCategory : "Exhibition";
  const entries = all.filter((entry) => {
    if (category === "upcoming") return entry.category === "Exhibition" && isUpcoming(entry);
    if (category === "stories") return entry.category !== "Exhibition";
    return category ? entry.category === category : true;
  });

  /* Page 1 holds the lead and six more; every page after it, nine. */
  const exhibitionView = category === "Exhibition" || category === "upcoming";
  const firstCapacity = FIRST_PAGE + (exhibitionView ? 0 : 1);
  const pages =
    entries.length <= firstCapacity
      ? 1
      : 1 + Math.ceil((entries.length - firstCapacity) / PER_PAGE);
  const current = Math.min(Math.max(Number.parseInt(page, 10) || 1, 1), pages);
  const lead = current === 1 && !exhibitionView ? entries[0] : null;
  const start = current === 1 ? (lead ? 1 : 0) : firstCapacity + (current - 2) * PER_PAGE;
  const grid = entries.slice(start, start + (current === 1 ? FIRST_PAGE : PER_PAGE));
  const upcoming = all.filter(isUpcoming).length;

  return (
    <main className="bg-paper">
      {/* ── the masthead ───────────────────────────────────────────────── */}
      <header className="border-b border-hairline">
        <div className="mx-auto max-w-[84rem] px-4 pb-7 pt-10 sm:px-8 sm:pb-9 sm:pt-14 lg:px-10 lg:pt-16">
          <p className="stamp text-faint">
            From Vasundhara
            {upcoming > 0 && (
              <span className="ml-3 text-earth">
                <span className="figures">{upcoming}</span> upcoming
              </span>
            )}
          </p>
          <h1 className="mt-3 text-[clamp(2.5rem,4.9vw,4.5rem)] leading-[1.06] tracking-[-0.035em] sm:mt-4">Exhibitions & news</h1>
          <p className="house-editorial-copy mt-4">
            Explore collection launches, upcoming exhibitions and stories behind our jewellery.
          </p>

          <nav aria-label="News categories" className="journal-choices mt-7 sm:mt-8">
            <Link href={categoryHref("Exhibition")} scroll={false} aria-current={exhibitionView ? "page" : undefined} className="journal-choice">
              Exhibitions <span aria-hidden="true">→</span>
            </Link>
            <Link href={categoryHref("stories")} scroll={false} aria-current={!exhibitionView ? "page" : undefined} className="journal-choice">
              News <span aria-hidden="true">→</span>
            </Link>
          </nav>
        </div>
      </header>

      <section
        id="stories"
        aria-label={exhibitionView ? "Exhibitions" : "News"}
        className="mx-auto max-w-[84rem] scroll-mt-[var(--header-h)] px-4 py-8 sm:px-8 sm:py-10 lg:px-10"
      >
        {entries.length === 0 ? (
          <div className="py-16 text-center">
            <h2 className="text-title">Nothing published yet</h2>
            <p className="prose-line mx-auto mt-3 max-w-[46ch] text-soft">
              {exhibitionView ? "Exhibition announcements will appear here when published." : "News from the house will appear here when published."}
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

                <ul className={`grid gap-x-8 gap-y-12 md:grid-cols-2 ${exhibitionView ? "" : "lg:grid-cols-3"} lg:gap-x-10 lg:gap-y-14`}>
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
              Seen something you’d like to try?
            </h2>
            <p className="prose-line mt-2 max-w-[52ch] text-soft">
              Share the piece or collection with our team to enquire about availability and arrange a visit.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link
              href="/private-viewing"
              className="script group inline-flex items-center gap-2 border border-earth bg-earth px-5 py-2.5 text-paper transition-colors duration-300 hover:bg-bark sm:px-7 sm:py-3"
            >
              Enquire about a viewing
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
