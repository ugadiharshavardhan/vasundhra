import Image from "next/image";
import Link from "next/link";

const DEFAULT_IMAGE = "/photos/web/full/VD_12.03.25_96696.webp";

const formatDate = (iso) => {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return "";
  }
};

export function NewsIntro({ news = [] }) {
  if (!news || news.length === 0) return null;

  const leadItem = news[0];
  const dateStr = formatDate(leadItem?.date);
  const imageSrc = leadItem?.image || DEFAULT_IMAGE;

  return (
    <section
      id="news-intro"
      aria-labelledby="news-intro-heading"
      className="border-t border-hairline bg-paper py-8 sm:py-12 md:py-14"
    >
      <div className="mx-auto max-w-[84rem] px-4 sm:px-8 lg:px-10">
        {/* Editorial Section Stamp */}
        <div className="mb-4 sm:mb-6 flex items-center justify-between">
          <p className="stamp text-faint">Atelier dispatches & exhibitions</p>
          <Link
            href="/news"
            className="script text-xs sm:text-sm text-earth hover:text-bark transition-colors inline-flex items-center gap-1.5"
          >
            <span>All dispatches</span>
            <span aria-hidden="true" className="font-mono text-xs">→</span>
          </Link>
        </div>

        {/* ── Refined News Intro Teaser Card (Clickable to /news) ── */}
        <Link
          href="/news"
          className="group block relative overflow-hidden rounded-2xl border border-hairline/90 bg-leaf/40 p-5 sm:p-7 md:p-8 transition-all duration-300 hover:border-earth/50 hover:bg-leaf/80 hover:shadow-lg hover:-translate-y-0.5"
          aria-label={`Read house dispatch: ${leadItem.title}`}
        >
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 lg:gap-10">
            {/* Left Content / Intro Teaser */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-soft">
                {leadItem.category && (
                  <span className="rounded-full bg-earth/15 px-2.5 py-0.5 text-[0.65rem] font-mono uppercase tracking-wider text-earth font-medium">
                    {leadItem.category}
                  </span>
                )}
                {dateStr && (
                  <>
                    <span aria-hidden="true" className="h-1 w-1 rounded-full bg-soft/40" />
                    <time dateTime={leadItem.date} className="script figures text-faint">
                      {dateStr}
                    </time>
                  </>
                )}
                <span aria-hidden="true" className="h-1 w-1 rounded-full bg-soft/40" />
                <span className="font-mono text-[0.68rem] tracking-wider text-earth/80 uppercase">
                  Atelier Journal · Dispatch
                </span>
              </div>

              <h2
                id="news-intro-heading"
                className="mt-2.5 sm:mt-3 text-lg sm:text-xl md:text-2xl font-serif text-earth group-hover:text-bark transition-colors leading-snug"
              >
                {leadItem.title}
              </h2>

              <p className="mt-2 text-xs sm:text-sm text-soft leading-relaxed line-clamp-2 max-w-[65ch]">
                {leadItem.summary ||
                  "Exhibitions, bridal curations, and dispatches from the workshop on historic gemstones and generational craftsmanship."}
              </p>

              <div className="mt-4 flex items-center gap-2 text-xs font-medium text-earth script group-hover:underline decoration-earth/50 underline-offset-4">
                <span>Read full story on the news journal</span>
                <span className="inline-block transition-transform duration-200 group-hover:translate-x-1 font-mono">
                  →
                </span>
              </div>
            </div>

            {/* Right Teaser Thumbnail (compact) */}
            {imageSrc && (
              <div className="relative h-28 w-full md:h-32 md:w-52 shrink-0 overflow-hidden rounded-xl border border-hairline/80 bg-tan">
                <Image
                  src={imageSrc}
                  alt={leadItem.title}
                  fill
                  sizes="(min-width: 768px) 210px, 100vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  unoptimized={imageSrc.startsWith("http")}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/30 via-transparent to-transparent opacity-40 group-hover:opacity-10 transition-opacity" />
              </div>
            )}
          </div>
        </Link>
      </div>
    </section>
  );
}
