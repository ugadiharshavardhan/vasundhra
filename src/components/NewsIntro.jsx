import Link from "next/link";

const NEWS_HIGHLIGHTS = [
  {
    category: "Exhibition",
    date: "Autumn 2026",
    title: "The Jubilee Hills Heirloom Exhibition",
    excerpt: "An exclusive seasonal preview of uncut diamond bridal choker necklaces and royal polki heirlooms at our Hyderabad flagship palace.",
  },
  {
    category: "Salon Dispatch",
    date: "Late Summer 2026",
    title: "Vijayawada Salon: Crafting Under True Daylight",
    excerpt: "A behind-the-scenes journal of our private consultations on MG Road, where gemstones are inspected under pure natural illumination.",
  },
  {
    category: "Craft Journal",
    date: "Summer 2026",
    title: "The Art of Reversible Setting: Mounts Finished in Secret",
    excerpt: "Why our master artisans finish the underside of every gold setting with identical precision to the visible gemstone face.",
  },
];

export function NewsIntro() {
  return (
    <section id="news" className="bg-paper scroll-mt-[var(--header-h)] border-t border-ink/10 py-24 sm:py-28">
      <div className="mx-auto max-w-[78rem] px-6 sm:px-10">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 pb-12 border-b border-ink/10">
          <div>
            <p className="script text-earth tracking-widest text-xs mb-2 uppercase">Atelier Chronicles</p>
            <h2 className="max-w-[18ch] font-display text-section leading-[1.15] text-ink">
              News & Chronicles
            </h2>
            <p className="mt-3 max-w-[50ch] text-sm leading-relaxed text-ink/75">
              Notes from the workshop and the showroom — announcements, exhibitions, and the occasional piece worth writing about on its own.
            </p>
          </div>
          <div>
            <Link
              href="/news"
              className="group inline-flex items-center gap-2 bg-ink px-5 py-3 text-leaf text-xs font-medium tracking-widest transition-all hover:bg-bark shadow-sm"
            >
              <span>View All News</span>
              <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">⟶</span>
            </Link>
          </div>
        </div>

        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {NEWS_HIGHLIGHTS.map((item) => (
            <article
              key={item.title}
              className="group flex flex-col justify-between rounded-sm border border-ink/10 bg-leaf/50 p-7 transition-all duration-300 hover:border-earth/40 hover:bg-leaf hover:shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-ink/50 pb-3 border-b border-ink/5">
                  <span className="script text-earth tracking-wider uppercase">{item.category}</span>
                  <span className="font-mono text-[0.7rem]">{item.date}</span>
                </div>
                <h3 className="mt-4 font-display text-lg sm:text-xl text-ink leading-snug group-hover:text-bark transition-colors">
                  {item.title}
                </h3>
                <p className="mt-3 text-xs leading-relaxed text-ink/70">
                  {item.excerpt}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-ink/5">
                <Link
                  href="/news"
                  className="script text-[0.68rem] text-bark tracking-wider hover:text-earth inline-flex items-center gap-1.5 font-medium"
                >
                  <span>Read Article</span>
                  <span aria-hidden="true">⟶</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
