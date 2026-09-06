import Link from "next/link";

const NEWS_HIGHLIGHTS = [
  {
    date: "Autumn 2026",
    title: "The Jubilee Hills heirloom exhibition",
    excerpt:
      "A seasonal preview of uncut diamond bridal chokers and court polki at the Hyderabad salon, shown for three weeks only.",
  },
  {
    date: "Late summer 2026",
    title: "Vijayawada: working under true daylight",
    excerpt:
      "Notes from the consultations on M.G. Road, where stones are inspected by the window rather than under a lamp.",
  },
  {
    date: "Summer 2026",
    title: "Why the back of a mount is finished",
    excerpt:
      "The underside of a setting is worked to the same standard as the face, for the one person who will ever see it.",
  },
];

/* Three dispatches, set as a ruled list rather than three bordered cards.
   A card is a promise that the things inside it are separable and clickable
   at every point; these are headlines, and a rule between them says so with
   less furniture. */
export function NewsIntro() {
  return (
    <section
      id="news"
      className="scroll-mt-[var(--header-h)] border-t border-hairline bg-paper"
    >
      <div className="mx-auto max-w-[84rem] px-6 py-20 sm:px-10 lg:py-28">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="max-w-[18ch] text-section leading-[1.1]">
              From the workshop
            </h2>
            <p className="mt-5 max-w-[52ch] prose-line text-soft">
              Exhibitions, salon dispatches, and the occasional piece worth
              writing about on its own.
            </p>
          </div>

          <Link href="/news" className="rule-link script shrink-0">
            All dispatches
          </Link>
        </div>

        <ul className="mt-14 border-t border-hairline lg:mt-20">
          {NEWS_HIGHLIGHTS.map((item) => (
            <li key={item.title} className="border-b border-hairline">
              <Link
                href="/news"
                className="group grid gap-3 py-7 transition-colors sm:grid-cols-12 sm:items-baseline sm:gap-8"
              >
                <p className="script figures text-faint sm:col-span-3 lg:col-span-2">
                  {item.date}
                </p>
                <h3 className="text-title leading-tight transition-colors group-hover:text-bark sm:col-span-9 lg:col-span-4">
                  {item.title}
                </h3>
                <p className="max-w-[52ch] text-[0.95rem] prose-line text-soft sm:col-span-9 sm:col-start-4 lg:col-span-6 lg:col-start-7">
                  {item.excerpt}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
