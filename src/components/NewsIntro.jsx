import Image from "next/image";
import Link from "next/link";

import { GoldRule, Ground, Motif, TONE } from "./Folio";
import { canOptimize } from "@/lib/imageUrl";

const DEFAULT_IMAGE = "/photos/web/full/VD_12.03.25_96696.webp";

const formatDate = (iso) => {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "";
  }
};

const formatDateRange = (start, end) => {
  if (!start && !end) return "";
  if (start && !end) return formatDate(start);
  if (!start && end) return formatDate(end);
  if (start === end) return formatDate(start);
  try {
    const s = new Date(start);
    const e = new Date(end);
    if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return "";
    const sMonth = s.toLocaleDateString("en-US", { month: "short" });
    const eMonth = e.toLocaleDateString("en-US", { month: "short" });
    const sYear = s.getFullYear();
    const eYear = e.getFullYear();
    if (sYear === eYear && sMonth === eMonth) {
      return `${sMonth} ${s.getDate()} – ${e.getDate()}, ${sYear}`;
    }
    if (sYear === eYear) {
      return `${sMonth} ${s.getDate()} – ${eMonth} ${e.getDate()}, ${sYear}`;
    }
    return `${sMonth} ${s.getDate()}, ${sYear} – ${eMonth} ${e.getDate()}, ${eYear}`;
  } catch {
    return "";
  }
};

export function NewsIntro({ news = [] }) {
  if (!news || news.length === 0) return null;

  // Show only top 2 most recent news items matching the reference layout
  const topNews = news.slice(0, 2);

  return (
    <section
      id="news-intro"
      aria-labelledby="news-intro-heading"
      className="relative overflow-x-clip py-12 sm:py-16 md:py-20"
    >
      {/* Lighter ivory after the milestones' sandstone, with the lake's
          flowers still falling into it from above, and a lotus low on the
          other side so the section closes on the painting too. */}
      <Ground tone={TONE.exhibitions} />
      <Motif
        name="lady-tree"
        opacity={0.5}
        sizes="13rem"
        className="left-0 top-[12%] hidden w-[9rem] lg:block xl:w-[12rem]"
      />
      <Motif
        name="pavilion-tower"
        opacity={0.5}
        sizes="10rem"
        className="bottom-0 right-0 hidden w-[7rem] lg:block xl:w-[9.5rem]"
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* The heading hangs on the left margin, where the rest of the
            site's headings hang, and is set at section size rather than at
            the size of a label — it was the smallest heading on the home
            page and read as a caption for the two cards under it rather
            than as the name of the section.

            The tracking comes in as the size goes up: 0.28em is right for
            a word set at 1rem and holds the letters apart like a fence at
            three times that. */}
        <h2
          id="news-intro-heading"
          className="text-[clamp(1.6rem,1.1rem+1.9vw,2.6rem)] font-medium uppercase leading-[1.1] tracking-[0.16em] sm:tracking-[0.2em]"
        >
          Exhibitions
        </h2>
        <GoldRule className="mb-8 mt-4 h-2 w-20 opacity-80 sm:mb-12 md:mb-14" />

        {/* 2-Column Grid (Image, Date, Title only) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          {topNews.map((item) => {
            const dateRangeStr = formatDateRange(item?.start_date, item?.end_date);
            const dateStr = dateRangeStr || formatDate(item?.date);
            const imageSrc = item?.image || DEFAULT_IMAGE;
            const articleHref = item.slug ? `/news/${item.slug}` : "/news";
            const mapQuery = [item.location, item.address].filter(Boolean).join(", ");
            const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;

            const todayStr = new Date().toISOString().split("T")[0];
            const isUpcoming = (item?.end_date || item?.start_date || item?.date || "") >= todayStr;

            return (
              <article key={item.id || item.slug} className="group flex flex-col">
                {/* News Image */}
                <Link
                  href={articleHref}
                  className="relative aspect-[16/10] w-full overflow-hidden bg-tan mb-4 sm:mb-5 ring-1 ring-gold/45 ring-offset-4 ring-offset-paper block focus:outline-none focus:ring-1 focus:ring-earth/50"
                  aria-label={item.title}
                >
                  <Image
                    src={imageSrc}
                    alt={item.title}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    unoptimized={!canOptimize(imageSrc)}
                  />
                  {isUpcoming && (
                    <div className="absolute top-3 left-3 z-10">
                      <span className="rounded-full border border-gold/80 bg-earth/95 px-3 py-1 text-[0.65rem] tracking-[0.16em] uppercase text-gold shadow-md font-medium backdrop-blur-xs flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-gold animate-pulse" />
                        Upcoming Exhibition
                      </span>
                    </div>
                  )}
                </Link>

                {/* Centered Date Range & Location */}
                <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-center text-xs font-description tracking-wide mb-2 sm:mb-2.5">
                  {dateStr && (
                    <time
                      dateTime={item.start_date || item.date}
                      className={`figures font-medium ${isUpcoming ? "text-earth text-sm font-semibold" : "text-faint"}`}
                    >
                      {dateStr}
                    </time>
                  )}
                  {dateStr && item.location && (
                    <span aria-hidden="true" className="h-[3px] w-[3px] rounded-full bg-gold/60" />
                  )}
                  {item.location && (
                    <a
                      href={mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-earth hover:underline underline-offset-2 transition-colors cursor-pointer font-medium"
                      title="Open venue in Google Maps"
                    >
                      {item.location}
                    </a>
                  )}
                </div>

                {/* Centered Title */}
                <h3 className="text-base sm:text-lg md:text-xl text-center leading-snug max-w-lg mx-auto">
                  <Link
                    href={articleHref}
                    className="hover:text-earth transition-colors block"
                  >
                    {item.title}
                  </Link>
                </h3>

                {item.address && (
                  <a
                    href={mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 block text-center text-[0.75rem] text-soft/80 hover:text-earth hover:underline line-clamp-1 max-w-md mx-auto cursor-pointer"
                    title="Open address in Google Maps"
                  >
                    {item.address}
                  </a>
                )}
              </article>
            );
          })}
        </div>

        {/* Navigation button to the news page */}
        <div className="mt-10 sm:mt-14 text-center">
          <Link
            href="/news"
            className="inline-flex items-center justify-center px-5 py-2 sm:px-8 sm:py-3.5 border border-earth/80 text-earth text-[0.7rem] sm:text-xs tracking-[0.22em] uppercase font-medium hover:bg-earth hover:text-paper transition-all duration-300 group shadow-sm hover:shadow-md"
          >
            <span>Explore Exhibitions</span>
            <span className="ml-2 font-mono text-xs transition-transform duration-200 group-hover:translate-x-1">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
