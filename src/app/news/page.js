import Image from "next/image";
import Link from "next/link";
import { getNews } from "@/lib/news";

export const metadata = {
  title: "News",
  description: "Notes from the workshop, exhibitions, and salon announcements.",
};

/* The newsroom, five dispatches at a time.
   ══════════════════════════════════════════════════════════════════════

   Five to a page, newest first. "View more" opens the next five in their
   place rather than under them, so the page is never longer than five.
   Pages are addresses (/news?page=2), so the back button, a shared link
   and a reload all land on the same five.

   No painting behind the page — plain paper, and the miniatures stand
   beside the column as single figures instead: the lady with her parrot
   and a lily on the left, the peacock and a lotus on the right, both
   turned in towards the dispatches. From md (a tablet held upright) the
   page is three columns and each figure is sticky in its own margin, so it
   keeps the reader company down all five rather than being left behind at
   the top. On a tablet the margins only have room for the lady and the
   peacock, so the plants join them from lg. On a phone there are no
   margins to stand in, so the lady and the peacock flank the heading
   instead, and the plants stay out.

   The lady, lily and lotus are cleaned copies of the sticker plates in
   /miniatures (scripts/clean-miniature-cutouts.mjs strips the grey ring
   and shadow the stickers were cut with); the peacock was already clean. */

const PER_PAGE = 5;

/* Each figure's own pixel size, so next/image reserves the right box. */
const LADY = { src: "/miniatures/cutouts/lady-parrot.webp", width: 464, height: 868 };
const LILY = { src: "/miniatures/cutouts/lily-plant.webp", width: 588, height: 1103 };
const PEACOCK = { src: "/miniatures/peacock.webp", width: 1024, height: 1024 };
const LOTUS = { src: "/miniatures/cutouts/lotus-flower.webp", width: 491, height: 1143 };

const DEFAULT_IMAGES = [
  "/photos/web/full/VD_12.03.25_96696.webp",
  "/photos/web/full/VD_12.03.25_96762.webp",
  "/photos/web/full/VD_12.03.25_96819.webp",
];

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

/* Page 1 is plain /news, so the address the menu links to and the address
   "Previous" returns to are the same one. The hash brings the reader to
   the top of the new five rather than leaving them at the foot of the page
   they pressed from. */
const pageHref = (n) => `${n > 1 ? `/news?page=${n}` : "/news"}#dispatches`;

export default async function NewsPage({ searchParams }) {
  const { page } = await searchParams;
  const entries = await getNews();

  const pages = Math.max(1, Math.ceil(entries.length / PER_PAGE));
  const current = Math.min(Math.max(Number.parseInt(page, 10) || 1, 1), pages);
  const start = (current - 1) * PER_PAGE;
  const shown = entries.slice(start, start + PER_PAGE);

  return (
    <main className="bg-paper md:grid md:grid-cols-[1fr_minmax(0,34rem)_1fr] lg:grid-cols-[1fr_44vw_1fr]">
      {/* ── the left margin: the lady and her parrot, a lily behind her ── */}
      {/* On a tablet each figure is sized to its margin, (100vw − 34rem) / 2,
          less the gutter, so it can never run into the column or off the
          screen. */}
      <aside aria-hidden="true" className="hidden md:block">
        <div className="sticky top-[calc(var(--header-h)+2.5rem)] mt-16 flex items-end justify-end pr-[2.5vw]">
          <Figure {...LILY} className="-mr-[2vw] hidden w-[min(8vw,9rem)] lg:block" />
          <Figure
            {...LADY}
            className="relative w-[min(calc((100vw_-_34rem)/2_-_4vw),9rem)] lg:w-[min(13vw,15rem)]"
          />
        </div>
      </aside>

      <div className="min-w-0">
        {/* ── the head ─────────────────────────────────────────────────── */}
        <header className="mx-auto max-w-[40rem] px-4 pb-10 pt-12 text-center sm:px-8 sm:pb-12 sm:pt-16 md:max-w-none md:px-0 md:pt-20 lg:pt-24">
          {/* On a phone the two figures flank the heading, in the same row
              as it and standing on its baseline, so they can never sit on
              the lede under it. Sized to the screen, so they read on a
              large phone and still leave the heading room on a small one.
              From md they are in the margins instead. */}
          <div className="flex items-end justify-center gap-3 sm:gap-6">
            <Figure {...LADY} className="w-[clamp(2.4rem,13vw,3.4rem)] md:hidden" />
            <div className="min-w-0">
              <p className="stamp text-faint">Notes from the atelier</p>
              <h1 className="mt-3 font-display text-display leading-[0.98] text-earth sm:mt-4">
                News
              </h1>
            </div>
            <Figure {...PEACOCK} className="w-[clamp(4.4rem,22vw,6rem)] md:hidden" />
          </div>
          <p className="line-clamp-2 prose-line mx-auto mt-5 max-w-[46ch] text-lede leading-relaxed text-soft sm:mt-6">
            New work, exhibitions, and notes from the workshop and the showroom.
          </p>
        </header>

        <section
          id="dispatches"
          aria-label={pages > 1 ? `Dispatches, page ${current} of ${pages}` : "Dispatches"}
          className="relative mx-auto w-full max-w-[40rem] px-4 pb-16 sm:px-8 sm:pb-24 md:max-w-none md:px-0 lg:pb-32"
        >
          {shown.length === 0 ? (
            <div className="mx-auto max-w-[46ch] border border-hairline bg-leaf px-6 py-8 text-center">
              <h2 className="font-display text-title text-earth">
                Nothing published yet
              </h2>
              <p className="mt-4 leading-relaxed text-soft">
                The first notes are being written. In the meantime, the work
                itself is on the jewellery and gallery pages.
              </p>
            </div>
          ) : (
            <ol className="flex flex-col gap-6 sm:gap-8">
              {shown.map((entry, idx) => {
                const number = start + idx + 1;
                const image = entry.image || DEFAULT_IMAGES[(number - 1) % DEFAULT_IMAGES.length];

                return (
                  <li key={entry.id || entry.slug}>
                    <article
                      id={entry.slug}
                      className="group overflow-hidden border border-hairline/90 bg-leaf transition-[border-color,box-shadow] duration-500 hover:border-earth/50 hover:shadow-[0_16px_36px_-12px_rgba(154,106,62,0.14)]"
                    >
                      <div className="relative aspect-[5/2] w-full overflow-hidden bg-tan">
                        <Image
                          src={image}
                          alt={entry.title}
                          fill
                          sizes="(min-width: 1024px) 44vw, (min-width: 768px) 34rem, (min-width: 640px) 40rem, 100vw"
                          priority={idx === 0}
                          unoptimized={image.startsWith("http")}
                          className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent opacity-60" />
                        {entry.category && (
                          <span className="absolute left-3.5 top-3.5 z-10 border border-hairline/60 bg-paper/95 px-3 py-1 text-[0.62rem] font-medium uppercase tracking-[0.2em] text-earth backdrop-blur-sm">
                            {entry.category}
                          </span>
                        )}
                      </div>

                      <div className="px-5 py-5 sm:px-7 sm:py-6">
                        <div className="flex items-center gap-2.5 text-xs text-faint">
                          <span className="font-mono text-[0.65rem] uppercase tracking-widest text-earth/80">
                            Dispatch {String(number).padStart(2, "0")}
                          </span>
                          <time dateTime={entry.date} className="script figures text-soft">
                            {formatDate(entry.date)}
                          </time>
                        </div>

                        <h2 className="mt-3 font-display text-title font-medium leading-snug text-earth transition-colors group-hover:text-bark">
                          {entry.title}
                        </h2>

                        <p className="line-clamp-2 prose-line mt-3 text-xs leading-relaxed text-soft sm:text-sm">
                          {entry.summary}
                        </p>

                        {entry.body && (
                          <p className="line-clamp-2 prose-line mt-3 border-t border-hairline/60 pt-3 text-xs leading-relaxed text-soft/90 sm:text-sm">
                            {entry.body}
                          </p>
                        )}
                      </div>
                    </article>
                  </li>
                );
              })}
            </ol>
          )}

          {pages > 1 && (
            <nav
              aria-label="News pages"
              className="mt-10 grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:mt-12"
            >
              <div>
                {current > 1 && (
                  <Link
                    href={pageHref(current - 1)}
                    className="script group inline-flex items-center gap-2 text-xs text-earth transition-colors hover:text-bark sm:text-sm"
                  >
                    <Arrow className="-scale-x-100 transition-transform duration-300 group-hover:-translate-x-1 motion-reduce:transition-none" />
                    Previous
                  </Link>
                )}
              </div>

              <p className="script figures text-center text-xs text-faint sm:text-sm">
                Page {current} of {pages}
              </p>

              <div className="text-right">
                {current < pages && (
                  <Link
                    href={pageHref(current + 1)}
                    className="script group inline-flex items-center gap-2 border border-earth/55 bg-parchment/70 px-4 py-2 text-xs text-earth transition-colors duration-300 hover:border-earth hover:bg-earth hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-earth sm:px-6 sm:py-3 sm:text-sm"
                  >
                    View more
                    <Arrow className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none" />
                  </Link>
                )}
              </div>
            </nav>
          )}
        </section>
      </div>

      {/* ── the right margin: the peacock, a lotus behind it ──────────── */}
      <aside aria-hidden="true" className="hidden md:block">
        <div className="sticky top-[calc(var(--header-h)+2.5rem)] mt-28 flex items-end pl-[2.5vw]">
          <Figure
            {...PEACOCK}
            className="relative w-[min(calc((100vw_-_34rem)/2_-_4vw),10rem)] lg:w-[min(16vw,18rem)]"
          />
          <Figure {...LOTUS} className="-ml-[3vw] mb-[1vw] hidden w-[min(7vw,8rem)] lg:block" />
        </div>
      </aside>
    </main>
  );
}

/* One miniature cutout: decoration only, so it is out of the accessibility
   tree and never takes a pointer. Its width comes from the caller; the
   height follows from the image's own proportions. */
function Figure({ src, width, height, className = "" }) {
  return (
    <Image
      src={src}
      alt=""
      aria-hidden="true"
      width={width}
      height={height}
      sizes="(min-width: 1024px) 16vw, 8rem"
      className={`pointer-events-none h-auto flex-none select-none ${className}`}
    />
  );
}

/* The arrow the site's other "View more" links carry, drawn rather than
   typed. Turned with a scale for "Previous". */
function Arrow({ className = "" }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 26 8"
      className={`h-2 w-[26px] ${className}`}
    >
      <path
        d="M0 4h20M16.6 1 20 4l-3.4 3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="square"
      />
    </svg>
  );
}
