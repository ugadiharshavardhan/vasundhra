import Image from "next/image";
import Link from "next/link";

import { canOptimize } from "@/lib/imageUrl";

/* The pieces the newsroom and its articles are set with.
   ══════════════════════════════════════════════════════════════════════

   The newsroom is where the house announces its exhibitions, salon
   viewings and new work ahead of time, so it is set as a journal: plain
   paper, photographs cut square, the category and date over every
   headline, and nothing painted behind the words.

   A dispatch dated after today is an announcement of something still to
   come, and says so with an "Upcoming" mark wherever it appears. The
   dashboard needs nothing new for this: an exhibition is announced by
   giving its dispatch the date it opens.

   The whole card is the link. The title carries the <a>, and its ::after is
   stretched over the card, so a screen reader hears one link with the
   title as its name, and a pointer can press anywhere on the card. */

export const articleHref = (entry) => `/news/${entry.slug}`;

export const categoryHref = (category) =>
  category ? `/news?category=${encodeURIComponent(category)}` : "/news";

export const formatDate = (iso) => {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

export const formatDateRange = (start, end) => {
  if (!start && !end) return "";
  if (start && !end) return formatDate(start);
  if (!start && end) return formatDate(end);
  if (start === end) return formatDate(start);
  try {
    const s = new Date(start);
    const e = new Date(end);
    if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return "";
    const sMonth = s.toLocaleDateString("en-IN", { month: "short" });
    const eMonth = e.toLocaleDateString("en-IN", { month: "short" });
    const sYear = s.getFullYear();
    const eYear = e.getFullYear();
    if (sYear === eYear && sMonth === eMonth) {
      return `${s.getDate()} – ${e.getDate()} ${sMonth} ${sYear}`;
    }
    if (sYear === eYear) {
      return `${s.getDate()} ${sMonth} – ${e.getDate()} ${eMonth} ${sYear}`;
    }
    return `${s.getDate()} ${sMonth} ${sYear} – ${e.getDate()} ${eMonth} ${eYear}`;
  } catch {
    return "";
  }
};

/* Today in India, as YYYY-MM-DD, to compare with the dashboard's dates. */
const todayInIndia = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

export const isUpcoming = (entry) =>
  Boolean(entry?.start_date || entry?.date) &&
  String(entry.start_date || entry.date).slice(0, 10) > todayInIndia();

/* The summary and the body together, at a steady 200 words a minute. */
export const readingTime = (entry) => {
  const words = `${entry.summary || ""} ${entry.body || ""}`.trim().split(/\s+/).filter(Boolean);
  return `${Math.max(1, Math.round(words.length / 200))} min read`;
};

/* The mark an announcement carries. */
export function UpcomingMark({ className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 bg-earth px-2.5 py-1 text-[0.6rem] font-medium uppercase tracking-[0.2em] text-paper ${className}`}
    >
      <span aria-hidden="true" className="h-1 w-1 rounded-full bg-paper" />
      Upcoming
    </span>
  );
}

/* Category, then date duration, location, reading time: the line over a headline. */
export function Meta({ entry, withReadingTime = false, withLocation = true, className = "" }) {
  const dateRange = formatDateRange(entry.start_date, entry.end_date);
  const date = dateRange || formatDate(entry.date);
  const mapQuery = [entry.location, entry.address].filter(Boolean).join(", ");
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  return (
    <p className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 ${className}`}>
      {entry.category && <span className="stamp text-earth">{entry.category}</span>}
      {entry.category && date && <Dot />}
      {date && (
        <time dateTime={entry.start_date || entry.date} className="script figures text-faint">
          {date}
        </time>
      )}
      {withLocation && entry.location && (
        <>
          <Dot />
          <a
            href={mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="relative z-20 script text-earth hover:underline underline-offset-2 transition-colors cursor-pointer"
            title="Open venue in Google Maps"
          >
            {entry.location}
          </a>
        </>
      )}
      {withReadingTime && (
        <>
          <Dot />
          <span className="script text-faint">{readingTime(entry)}</span>
        </>
      )}
    </p>
  );
}

function Dot() {
  return <span aria-hidden="true" className="h-[3px] w-[3px] rounded-full bg-faint" />;
}

function Picture({ entry, sizes, priority = false, mark = true, className = "" }) {
  return (
    <div className={`jewel-light relative overflow-hidden bg-tan ${className}`}>
      <Image
        src={entry.image}
        alt=""
        fill
        sizes={sizes}
        priority={priority}
        unoptimized={!canOptimize(entry.image)}
        className={`${entry.category === "Exhibition" ? "exhibition-image" : ""} object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100`}
      />
      {mark && isUpcoming(entry) && <UpcomingMark className="absolute left-3 top-3" />}
    </div>
  );
}

function StretchedLink({ entry }) {
  return (
    <Link
      href={articleHref(entry)}
      className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
    >
      {entry.title}
    </Link>
  );
}

const CARD_FOCUS =
  "has-[a:focus-visible]:outline has-[a:focus-visible]:outline-1 has-[a:focus-visible]:outline-offset-8 has-[a:focus-visible]:outline-earth";

/* The lead story: the picture wide on the left, the story beside it from
   lg, one above the other below that. */
export function FeaturedStory({ entry }) {
  const mapQuery = [entry.location, entry.address].filter(Boolean).join(", ");
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  return (
    <article className={`group relative grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:items-center lg:gap-12 ${CARD_FOCUS}`}>
      <Picture
        entry={entry}
        priority
        sizes="(min-width: 1024px) 50vw, 100vw"
        className="aspect-[16/10]"
      />

      <div>
        <Meta entry={entry} withReadingTime />
        <h2 className="mt-4 text-section leading-[1.12] transition-colors duration-300 group-hover:text-bark">
          <StretchedLink entry={entry} />
        </h2>
        {entry.summary && (
          <p className="prose-line mt-4 max-w-[52ch] text-lg leading-[1.75] text-soft">
            {entry.summary}
          </p>
        )}
        {entry.address && (
          <p className="mt-2.5 text-[0.8rem] text-soft/80 max-w-[52ch]">
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-20 hover:text-earth hover:underline cursor-pointer"
              title="Open address in Google Maps"
            >
              {entry.address}
            </a>
          </p>
        )}
        <ReadMore className="mt-6">{entry.category === "Exhibition" ? "View exhibition details" : "Read the story"}</ReadMore>
      </div>
    </article>
  );
}

/* One story in the grid. */
export function StoryCard({ entry, headingLevel = "h3" }) {
  const Heading = headingLevel;
  const mapQuery = [entry.location, entry.address].filter(Boolean).join(", ");
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  return (
    <article data-house-reveal="exhibition" className={`group relative flex h-full flex-col ${CARD_FOCUS}`}>
      <Picture
        entry={entry}
        sizes="(min-width: 1024px) 26rem, (min-width: 768px) 46vw, 100vw"
        className="aspect-[16/10]"
      />
      <div className="flex flex-1 flex-col pt-5">
        <Meta entry={entry} />
        <Heading className="mt-3 text-title leading-snug transition-colors duration-300 group-hover:text-bark">
          <StretchedLink entry={entry} />
        </Heading>
        {entry.summary && (
          <p className="prose-line mt-2.5 text-lg leading-[1.75] text-soft">{entry.summary}</p>
        )}
        {entry.address && (
          <p className="mt-2 text-[0.75rem] text-faint line-clamp-1">
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-20 hover:text-earth hover:underline cursor-pointer"
              title="Open address in Google Maps"
            >
              {entry.address}
            </a>
          </p>
        )}
        <p className="script mt-auto pt-4 text-faint">{readingTime(entry)}</p>
      </div>
    </article>
  );
}

/* A dispatch as one line in a list: a small square picture and the
   headline beside it, for the article page's margin. */
export function StoryLine({ entry }) {
  return (
    <article className={`group relative flex gap-4 ${CARD_FOCUS}`}>
      <Picture entry={entry} sizes="5rem" mark={false} className="aspect-square w-20 flex-none" />
      <div className="min-w-0">
        <p className="script figures text-faint">{formatDate(entry.date)}</p>
        <h3 className="mt-1 line-clamp-3 text-[0.9rem] leading-snug transition-colors duration-300 group-hover:text-bark">
          <StretchedLink entry={entry} />
        </h3>
      </div>
    </article>
  );
}

/* The card's call to read on. Not a link itself (the card already is
   one), so it is the words and the arrow, moving with the card's hover. */
function ReadMore({ children, className = "" }) {
  return (
    <span aria-hidden="true" className={`script flex items-center gap-2 text-earth ${className}`}>
      {children}
      <Arrow className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none" />
    </span>
  );
}

/* The arrow the site's other "View more" links carry, drawn rather than
   typed. Turned with a scale for "Previous". */
export function Arrow({ className = "" }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 26 8"
      className={`h-2 w-[26px] flex-none ${className}`}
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
