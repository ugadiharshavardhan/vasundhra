"use client";
import { useMemo, useState } from "react";
import { RevealWords } from "./RevealWords";
import Image from "next/image";
import Link from "next/link";
import { Ground, TONE } from "./Folio";
import { canOptimize } from "@/lib/imageUrl";
import { formatDate, formatDateRange } from "@/app/news/NewsParts";

function EventDetails({ event }) {
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const start = event.start_date || event.date;
  const end = event.end_date || start;
  const status = start > today ? "Upcoming exhibition" : end >= today ? "Now showing" : "Past exhibition";
  const date = formatDateRange(event.start_date, event.end_date) || formatDate(event.date);

  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm text-ink/75">
      <span className="stamp text-bark">{status}</span>
      {date && <time dateTime={start}>{date}</time>}
      {event.location && <span>{event.location}</span>}
    </div>
  );
}

export function NewsIntro({ news = [] }) {
  const [view, setView] = useState("Exhibitions");
  const events = useMemo(() => news
    .filter((entry) => view === "Exhibitions"
      ? entry.category?.toLowerCase() === "exhibition"
      : entry.category?.toLowerCase() !== "exhibition")
    .slice(0, 3), [news, view]);
  if (!news.length) return null;

  const columns = {
    1: "max-w-2xl",
    2: "sm:grid-cols-2",
    3: "sm:grid-cols-2 lg:grid-cols-3",
  }[events.length];

  return (
    <section id="news-intro" aria-labelledby="news-intro-heading" className="relative scroll-mt-[var(--header-h)]">
      <Ground tone={TONE.exhibitions} />
      <div className="relative mx-auto max-w-[84rem] px-5 py-14 sm:px-10 sm:py-20 lg:px-14">
        <div data-house-reveal="heading" className="flex flex-wrap items-end justify-between gap-x-6 gap-y-5 border-b border-gold/55 pb-6">
          <h2 id="news-intro-heading" className="text-[clamp(2.5rem,5vw,4.5rem)] leading-none tracking-[-0.025em]">
            <RevealWords text="From the house" />
          </h2>
          <Link href={view === "Exhibitions" ? "/news?category=Exhibition#stories" : "/news?category=stories#stories"} className="salon-text-link text-bark">
            View all {view.toLowerCase()} <span aria-hidden="true">↗</span>
          </Link>
        </div>

        <div role="group" aria-label="Filter the house journal" className="journal-choices mt-6">
          {["Exhibitions", "News"].map((label) => (
            <button key={label} type="button" aria-controls="house-journal-entries" aria-pressed={view === label} onClick={() => setView(label)} className="journal-choice">
              {label} <span aria-hidden="true">→</span>
            </button>
          ))}
        </div>

        <div id="house-journal-entries">
          {events.length ? <ul aria-label={view} className={`mt-7 grid gap-x-5 gap-y-6 sm:mt-9 lg:gap-x-7 ${columns || ""}`}>
            {events.map((event, index) => (
              <li key={event.slug} data-house-reveal="exhibition" style={{ "--house-order": index }}>
                <article className="h-full">
                  <Link
                    href={`/news/${event.slug}`}
                    aria-labelledby={`exhibition-${event.slug}`}
                    className="exhibition-card group flex h-full flex-col border border-gold/40 bg-leaf/55 p-2.5 sm:p-3"
                  >
                    <div className="exhibition-photo jewel-light relative aspect-[4/3] overflow-hidden bg-tan">
                      <Image
                        src={event.image}
                        alt={event.image_caption || ""}
                        fill
                        sizes={events.length < 3
                          ? "(min-width: 1280px) 35rem, (min-width: 640px) 46vw, 92vw"
                          : "(min-width: 1280px) 26vw, (min-width: 640px) 46vw, 92vw"}
                        unoptimized={!canOptimize(event.image)}
                        className="exhibition-image object-cover object-[50%_42%] motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.025]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col px-3 pb-3 pt-4 sm:px-4 sm:pb-4">
                      {view === "Exhibitions" ? <EventDetails event={event} /> : (
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-base text-ink/75">
                          <span className="font-futura text-bark">{event.category || "News"}</span>
                          {event.date && <time dateTime={event.date}>{formatDate(event.date)}</time>}
                        </div>
                      )}
                      <h3 id={`exhibition-${event.slug}`} className="mt-2 text-[clamp(1.5rem,2.8vw,2.45rem)] leading-tight text-ink">
                        {event.title}
                      </h3>
                      {event.summary && <p className="mt-3 text-lg leading-[1.75] text-ink/80">{event.summary}</p>}
                      <span className="mt-auto flex items-center justify-between gap-3 pt-4 text-bark">
                        <span className="font-futura text-base">{view === "Exhibitions" ? "View event details" : "Read the story"}</span>
                        <span
                          aria-hidden="true"
                          className="exhibition-arrow grid size-10 shrink-0 place-items-center rounded-full border border-gold/55 text-lg motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-focus-visible:translate-x-0.5"
                        >
                          ↗
                        </span>
                      </span>
                    </div>
                  </Link>
                </article>
              </li>
            ))}
          </ul> : <div className="mt-7 border-y border-gold/30 py-8">
            <p className="text-lg text-ink/80">{view === "Exhibitions" ? "There are no exhibitions to show at the moment." : "There are no news stories to show at the moment."}</p>
          </div>}
        </div>
      </div>
    </section>
  );
}
