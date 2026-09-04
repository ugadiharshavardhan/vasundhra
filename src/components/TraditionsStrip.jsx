import Link from "next/link";
import { TRADITIONS } from "@/data/traditions";

/* The home page's short account of the four traditions. Deliberately not the
   Jewellery page's layout at smaller scale: this one is a single row of marks
   that names them and hands the reader on, rather than a second telling. */
export function TraditionsStrip() {
  return (
    <section id="jewellery" className="bg-paper scroll-mt-[var(--header-h)] border-t border-ink/10">
      <div className="mx-auto max-w-[78rem] px-6 py-24 sm:px-10 lg:py-28">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 pb-4">
          <div>
            <p className="script text-earth tracking-widest text-xs mb-2 uppercase">The Jewellery Collection</p>
            <h2 className="max-w-[18ch] font-display text-section leading-[1.15] text-ink">
              Four traditions the house works in
            </h2>
            <p className="mt-3 max-w-[50ch] text-sm leading-relaxed text-ink/75">
              Every piece the house creates belongs to one of four royal traditions. They differ in how the stone is cut, how it is held, and what the metal is asked to do.
            </p>
          </div>
          <Link
            href="/jewellery"
            className="group inline-flex items-center gap-2 bg-ink px-5 py-3 text-leaf text-xs font-medium tracking-widest transition-all hover:bg-bark shadow-sm"
          >
            <span>Explore All Jewellery</span>
            <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">⟶</span>
          </Link>
        </div>

        <ul className="mt-14 grid grid-cols-2 gap-x-8 gap-y-12 lg:grid-cols-4 lg:gap-x-12">
          {TRADITIONS.map(({ name, cut, Cut }) => (
            <li key={name} className="group">
              <div className="flex aspect-square items-center justify-center bg-tan/60 transition-colors duration-300 group-hover:bg-tan">
                <Cut className="w-[58%] text-bark/50 transition-transform duration-500 group-hover:scale-105" />
              </div>
              <h3 className="mt-5 font-display text-xl sm:text-2xl text-bark">{name}</h3>
              <p className="script mt-2 text-ink/70 text-xs">{cut}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
