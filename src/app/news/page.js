import Image from "next/image";
import { getNews } from "@/lib/news";

export const metadata = {
  title: "News",
  description: "Notes from the workshop, exhibitions, and salon announcements.",
};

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

export default async function NewsPage() {
  const entries = await getNews();

  return (
    <main>
      <section className="bg-paper">
        <div className="mx-auto max-w-[78rem] px-4 pb-4 pt-12 sm:px-8 sm:pt-16 md:pt-20 lg:pt-28 lg:px-10">
          <h1 className="max-w-[16ch] font-display text-display leading-[0.98] text-earth">
            News
          </h1>
          <p className="mt-6 sm:mt-10 max-w-[54ch] text-lede leading-relaxed text-soft">
            Notes from the workshop and the showroom — new work, exhibitions, and
            the occasional piece worth writing about on its own.
          </p>
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto max-w-[78rem] px-4 pb-16 sm:px-8 lg:px-10 lg:pb-32">
          {entries.length === 0 ? (
            <div className="max-w-[46ch] border-l border-earth/40 pl-6">
              <h2 className="font-display text-title text-earth">
                Nothing published yet
              </h2>
              <p className="mt-4 leading-relaxed text-soft">
                The first notes are being written. In the meantime, the work
                itself is on the jewellery and gallery pages.
              </p>
            </div>
          ) : (
            <>
              {/* ── Featured Dispatch ── */}
              {entries[0] && (
                <article className="group mb-12 overflow-hidden border border-hairline/90 bg-leaf transition-all duration-500 hover:border-earth/50 hover:shadow-[0_20px_40px_-15px_rgba(154,106,62,0.14)] lg:grid lg:grid-cols-12">
                  <div className="relative min-h-[18rem] sm:min-h-[22rem] lg:min-h-[28rem] lg:col-span-7 overflow-hidden bg-tan">
                    <Image
                      src={entries[0].image || DEFAULT_IMAGES[0]}
                      alt={entries[0].title}
                      fill
                      sizes="(min-width: 1024px) 60vw, 100vw"
                      className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                      priority
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent opacity-60" />
                    {entries[0].category && (
                      <span className="absolute left-4 top-4 z-10 border border-hairline/60 bg-paper/95 px-3 py-1 text-[0.62rem] font-medium uppercase tracking-[0.22em] text-earth backdrop-blur-sm">
                        {entries[0].category}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5 lg:p-10">
                    <div>
                      <div className="flex items-center gap-2.5 text-xs text-faint">
                        <span className="font-mono text-[0.68rem] tracking-widest text-earth/80 uppercase">
                          Dispatch 01
                        </span>
                        <span aria-hidden="true" className="h-1 w-1 rounded-full bg-earth/40" />
                        <time dateTime={entries[0].date} className="script figures text-soft">
                          {formatDate(entries[0].date)}
                        </time>
                      </div>

                      <h2 className="mt-4 font-display text-title leading-snug font-medium text-earth transition-colors group-hover:text-bark">
                        {entries[0].title}
                      </h2>

                      <p className="prose-line mt-4 text-xs sm:text-sm text-soft leading-relaxed">
                        {entries[0].summary}
                      </p>

                      {entries[0].body && (
                        <p className="prose-line mt-4 border-t border-hairline/60 pt-4 text-xs sm:text-sm text-soft/90 leading-relaxed">
                          {entries[0].body}
                        </p>
                      )}
                    </div>

                    <div className="mt-8 flex items-center justify-between border-t border-hairline/60 pt-4">
                      <span className="script text-xs text-earth">
                        Atelier lead chronicle
                      </span>
                      <span className="stamp text-[0.62rem] text-faint">
                        Vasundhara
                      </span>
                    </div>
                  </div>
                </article>
              )}

              {/* ── Additional Dispatches ── */}
              {entries.length > 1 && (
                <div className="grid gap-8 sm:gap-10 md:grid-cols-2 lg:grid-cols-2">
                  {entries.slice(1).map((entry, idx) => {
                    const cardImg = entry.image || DEFAULT_IMAGES[(idx + 1) % DEFAULT_IMAGES.length];
                    const dispatchNumber = String(idx + 2).padStart(2, "0");

                    return (
                      <article
                        key={entry.slug}
                        className="group flex flex-col overflow-hidden border border-hairline/80 bg-leaf transition-all duration-500 hover:-translate-y-1.5 hover:border-earth/50 hover:shadow-[0_16px_36px_-12px_rgba(154,106,62,0.14)]"
                      >
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-tan">
                          <Image
                            src={cardImg}
                            alt={entry.title}
                            fill
                            sizes="(min-width: 1024px) 50vw, 100vw"
                            className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent opacity-60" />

                          {entry.category && (
                            <span className="absolute left-3.5 top-3.5 z-10 border border-hairline/60 bg-paper/92 px-3 py-1 text-[0.62rem] font-medium uppercase tracking-[0.2em] text-earth backdrop-blur-sm shadow-xs">
                              {entry.category}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                          <div>
                            <div className="flex items-center gap-2 text-xs text-faint">
                              <span className="font-mono text-[0.65rem] tracking-widest text-earth/80 uppercase">
                                Dispatch {dispatchNumber}
                              </span>
                              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-earth/40" />
                              <time dateTime={entry.date} className="script figures text-soft">
                                {formatDate(entry.date)}
                              </time>
                            </div>

                            <h2 className="mt-3.5 font-display text-title leading-snug font-medium text-earth transition-colors group-hover:text-bark">
                              {entry.title}
                            </h2>

                            <p className="prose-line mt-3.5 text-xs sm:text-sm text-soft leading-relaxed">
                              {entry.summary}
                            </p>

                            {entry.body && (
                              <p className="prose-line mt-4 border-t border-hairline/50 pt-4 text-xs sm:text-sm text-soft/90 leading-relaxed">
                                {entry.body}
                              </p>
                            )}
                          </div>

                          <div className="mt-6 flex items-center justify-between border-t border-hairline/60 pt-4">
                            <span className="script text-xs text-earth">
                              Atelier dispatch
                            </span>
                            <span className="stamp text-[0.6rem] text-faint">
                              Vasundhara
                            </span>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </main>
  );
}
