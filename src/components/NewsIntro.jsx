import Image from "next/image";
import Link from "next/link";

import { Ghost, GoldRule, Ground, TONE } from "./Folio";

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
      <Ghost
        name="flowers-left"
        opacity={0.22}
        className="-left-8 top-6 w-[14rem] sm:w-[18rem] lg:w-[22rem]"
      />
      <Ghost
        name="lotuses"
        opacity={0.2}
        className="-right-6 bottom-4 hidden w-[14rem] md:block lg:w-[17rem]"
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Centered Minimal Header */}
        <h2
          id="news-intro-heading"
          className="text-xs sm:text-[0.8rem] tracking-[0.32em] text-ink uppercase text-center"
        >
          EXHIBITIONS
        </h2>
        <GoldRule className="mx-auto mt-3 mb-8 h-2 w-20 opacity-80 sm:mb-12 md:mb-14" />

        {/* 2-Column Grid (Image, Date, Title only) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          {topNews.map((item) => {
            const dateStr = formatDate(item?.date);
            const imageSrc = item?.image || DEFAULT_IMAGE;

            return (
              <article key={item.id || item.slug} className="group flex flex-col">
                <Link
                  href={item.slug ? `/news/${item.slug}` : "/news"}
                  className="block focus:outline-none focus:ring-1 focus:ring-earth/50"
                  aria-label={item.title}
                >
                  {/* News Image */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-tan mb-4 sm:mb-5 ring-1 ring-gold/45 ring-offset-4 ring-offset-[#f0dfc5]">
                    <Image
                      src={imageSrc}
                      alt={item.title}
                      fill
                      sizes="(min-width: 768px) 50vw, 100vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      unoptimized={imageSrc.startsWith("http")}
                    />
                  </div>

                  {/* Centered Date */}
                  {dateStr && (
                    <time
                      dateTime={item.date}
                      className="block text-center text-xs font-description text-faint tracking-wide mb-2 sm:mb-2.5"
                    >
                      {dateStr}
                    </time>
                  )}

                  {/* Centered Title */}
                  <h3 className="text-base sm:text-lg md:text-xl text-ink text-center leading-snug group-hover:text-earth transition-colors max-w-lg mx-auto">
                    {item.title}
                  </h3>
                </Link>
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
