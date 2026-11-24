import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { canOptimize } from "@/lib/imageUrl";
import { getNews, getNewsArticle } from "@/lib/news";
import {
  Arrow,
  Meta,
  StoryCard,
  StoryLine,
  UpcomingMark,
  categoryHref,
  formatDate,
  formatDateRange,
  isUpcoming,
} from "../NewsParts";
import { ShareBar } from "../ShareBar";

/* One story, read in full.
   ══════════════════════════════════════════════════════════════════════

   Set as a journal article on plain paper: the way back and the category
   over the headline, the summary as its standfirst, the date and reading
   time with the ways to share it, then the photograph across the column
   and the text at a reading measure. From lg the newest other stories
   stand in a margin beside the text.

   An announcement (a story dated after today) carries a notice in the
   text with the date it opens and the way to book a viewing before then,
   since bringing people to it is the reason it was published.

   The body is written in the dashboard as plain text, so each line it was
   typed on is a paragraph here. A story saved without a body still has its
   summary, which is then the whole of the text.

   The stories are known up front, so each gets its page at build and is
   kept fresh by the same "news" tag the dashboard expires on save; one
   published after the build is rendered on its first visit. */

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateStaticParams() {
  const entries = await getNews();
  return entries.filter((entry) => entry.slug).map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const found = await getNewsArticle(slug);
  if (!found) return { title: "Story not found" };

  const { article } = found;
  return {
    title: article.title,
    description: article.summary,
    openGraph: {
      type: "article",
      title: article.title,
      description: article.summary,
      publishedTime: article.date,
      ...(article.image?.startsWith("http") ? { images: [article.image] } : null),
    },
  };
}

const paragraphsOf = (text) =>
  String(text || "")
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

export default async function NewsArticlePage({ params }) {
  const { slug } = await params;
  const found = await getNewsArticle(slug);
  if (!found) notFound();

  const { article, related, latest } = found;
  const body = paragraphsOf(article.body);
  const upcoming = isUpcoming(article);

  return (
    <main className="bg-paper">
      <article>
        {/* ── the head ───────────────────────────────────────────────── */}
        <header className="mx-auto max-w-[84rem] px-4 pt-8 sm:px-8 sm:pt-12 lg:px-10 lg:pt-16">
          <nav aria-label="Breadcrumb">
            <ol className="script flex flex-wrap items-center gap-2 text-faint">
              <li>
                <Link href="/news" className="transition-colors hover:text-earth">
                  News
                </Link>
              </li>
              {article.category && (
                <>
                  <li aria-hidden="true">/</li>
                  <li>
                    <Link href={categoryHref(article.category)} className="transition-colors hover:text-earth">
                      {article.category}
                    </Link>
                  </li>
                </>
              )}
            </ol>
          </nav>

          <div className="mt-8 max-w-[54rem] sm:mt-10">
            <div className="flex flex-wrap items-center gap-3">
              {upcoming && <UpcomingMark />}
              {article.category && <span className="stamp text-earth">{article.category}</span>}
            </div>
            <h1 className="mt-4 text-display leading-[1.06] sm:mt-5">{article.title}</h1>
            {article.summary && (
              <p className="prose-line mt-5 max-w-[60ch] text-lede text-soft sm:mt-6">
                {article.summary}
              </p>
            )}
          </div>

          <div className="mt-8 flex flex-col gap-4 border-y border-hairline py-4 sm:flex-row sm:items-center sm:justify-between">
            <Meta entry={{ ...article, category: null }} withReadingTime />
            <ShareBar title={article.title} />
          </div>
        </header>

        {/* ── the photograph ─────────────────────────────────────────── */}
        <figure className="mx-auto mt-8 max-w-[84rem] px-4 sm:mt-10 sm:px-8 lg:px-10">
          <div className={`relative overflow-hidden bg-tan ${article.image_caption ? "aspect-[4/3] max-h-[36rem]" : "aspect-[16/10] sm:aspect-[21/9]"}`}>
            <Image
              src={article.image}
              alt={article.image_caption || article.title}
              fill
              preload
              sizes="(min-width: 1344px) 80rem, 100vw"
              unoptimized={!canOptimize(article.image)}
              className={`${article.category === "Exhibition" ? "exhibition-image" : ""} ${article.image_caption ? "object-contain" : "object-cover"}`}
            />
          </div>
          {article.image_caption && <figcaption className="mt-3 text-sm text-ink/75">{article.image_caption}</figcaption>}
        </figure>

        {/* ── the text, and the margin beside it ─────────────────────── */}
        <div className="mx-auto grid max-w-[84rem] gap-12 px-4 pb-16 pt-10 sm:px-8 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-16 lg:px-10 lg:pb-24 xl:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="min-w-0 max-w-[44rem]">
            {(article.location || article.address || article.start_date || upcoming) && (
              <aside
                aria-label="Exhibition details"
                className="mb-10 border-l-2 border-earth bg-tan/50 px-5 py-5 sm:px-6"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <p className="stamp text-earth">
                    {upcoming ? "Exhibition Notice" : "Exhibition & Atelier Details"}
                  </p>
                  {article.location && (
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([article.location, article.address].filter(Boolean).join(", "))}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded border border-earth/30 bg-earth/10 px-2.5 py-1 text-[0.7rem] font-medium uppercase tracking-wider text-earth hover:bg-earth hover:text-paper transition-colors inline-flex items-center gap-1 cursor-pointer"
                      title="Open venue in Google Maps"
                    >
                      <span>{article.location}</span>
                      <span className="text-[0.65rem] opacity-75">↗</span>
                    </a>
                  )}
                </div>

                <div className="mt-3">
                  <p className="text-title leading-snug">
                    {article.start_date && article.end_date
                      ? formatDateRange(article.start_date, article.end_date)
                      : `Opens ${formatDate(article.date)}`}
                  </p>
                  {(article.start_date || article.end_date) && (
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-faint font-description">
                      {article.start_date && (
                        <span>
                          <strong className="text-ink font-medium">Start:</strong> {formatDate(article.start_date)}
                        </span>
                      )}
                      {article.start_date && article.end_date && <span aria-hidden="true">·</span>}
                      {article.end_date && (
                        <span>
                          <strong className="text-ink font-medium">End:</strong> {formatDate(article.end_date)}
                        </span>
                      )}
                    </p>
                  )}
                </div>

                {article.address && (
                  <p className="mt-2.5 text-body text-soft text-xs sm:text-sm leading-relaxed">
                    <strong className="text-ink font-medium">Venue Address:</strong>{" "}
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([article.location, article.address].filter(Boolean).join(", "))}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-earth hover:underline cursor-pointer"
                      title="Open address in Google Maps"
                    >
                      {article.address} ↗
                    </a>
                  </p>
                )}

                <p className="line-clamp-2 prose-line mt-3 text-body text-soft">
                  Viewings and consultations are by private appointment at our salons.
                </p>
                <Link
                  href="/private-viewing"
                  className="script group mt-4 inline-flex items-center gap-2 text-earth transition-colors hover:text-bark"
                >
                  Book a private viewing
                  <Arrow className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none" />
                </Link>
              </aside>
            )}

            {body.length > 0 ? (
              <div className="space-y-6">
                {body.map((paragraph, i) => (
                  <p
                    key={i}
                    className={`prose-line text-[clamp(0.9rem,0.84rem+0.3vw,1.08rem)] text-ink/85 ${
                      i === 0
                        ? "first-letter:float-left first-letter:mr-2 first-letter:mt-1 first-letter:font-display first-letter:text-[3.4em] first-letter:leading-[0.8] first-letter:text-earth"
                        : ""
                    }`}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            ) : null}

            {/* The foot of the article: where it is filed, and the one
                thing to do after reading it. A story with no body has
                said everything in its standfirst, so the foot follows the
                photograph directly rather than after an empty column. */}
            <div className={body.length > 0 || upcoming ? "mt-12 border-t border-hairline pt-8" : ""}>
              <div className="flex flex-wrap items-center justify-between gap-4">
                {article.category && (
                  <p className="script text-faint">
                    Filed under{" "}
                    <Link href={categoryHref(article.category)} className="text-earth hover:text-bark">
                      {article.category}
                    </Link>
                  </p>
                )}
                <ShareBar title={article.title} />
              </div>
            </div>
            {article.source_url && (
              <a href={article.source_url} className="salon-text-link mt-6 text-bark">
                {article.source_label || "Exhibition source"} <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>

          {latest.length > 0 && (
            <aside aria-labelledby="latest-heading" className="hidden lg:block">
              <div className="sticky top-[calc(var(--header-h)+2rem)]">
                <h2 id="latest-heading" className="stamp border-b border-hairline pb-3 text-faint">
                  Latest stories
                </h2>
                <ul className="mt-6 space-y-6">
                  {latest.map((entry) => (
                    <li key={entry.id || entry.slug}>
                      <StoryLine entry={entry} />
                    </li>
                  ))}
                </ul>
                <Link
                  href="/news"
                  className="script group mt-8 inline-flex items-center gap-2 text-earth transition-colors hover:text-bark"
                >
                  All stories
                  <Arrow className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none" />
                </Link>
              </div>
            </aside>
          )}
        </div>
      </article>

      {/* ── read next ─────────────────────────────────────────────────── */}
      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="border-t border-hairline bg-leaf/60">
          <div className="mx-auto max-w-[84rem] px-4 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
            <div className="mb-8 flex items-baseline justify-between gap-4 sm:mb-10">
              <h2 id="related-heading" className="text-title">
                Read next
              </h2>
              <Link
                href="/news"
                className="script group inline-flex items-center gap-2 text-earth transition-colors hover:text-bark"
              >
                All stories
                <Arrow className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none" />
              </Link>
            </div>
            <ul className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-10">
              {related.map((entry) => (
                <li key={entry.id || entry.slug}>
                  <StoryCard entry={entry} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </main>
  );
}
