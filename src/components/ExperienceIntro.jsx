import Link from "next/link";
import { Lozenge } from "./Ornaments";

const OFFERINGS = [
  {
    title: "Visit the showroom",
    body: "Pieces are best seen in person, under light that behaves like daylight. Handle them freely; nothing is kept behind glass that cannot be brought out.",
  },
  {
    title: "Commission a piece",
    body: "Bring a stone, an heirloom to rework, or an occasion and a vision. The design is drawn before anything is cut, and you approve it before work begins.",
  },
  {
    title: "Care and restoration",
    body: "Settings loosen and gold wears thin over generations — both are ordinary, and both are fixable. Bring a piece back whenever it needs checking.",
  },
];

export function ExperienceIntro() {
  return (
    <section id="experience" className="bg-paper scroll-mt-[var(--header-h)] border-t border-ink/10 py-24 sm:py-28">
      <div className="mx-auto max-w-[78rem] px-6 sm:px-10">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 pb-12 border-b border-ink/10">
          <div>
            <p className="script text-earth tracking-widest text-xs mb-2 uppercase">Bespoke Hospitality</p>
            <h2 className="max-w-[18ch] font-display text-section leading-[1.15] text-ink">
              The Vasundhara Experience
            </h2>
            <p className="mt-3 max-w-[50ch] text-sm leading-relaxed text-ink/75">
              Acquiring fine jewellery of this stature is unhurried on purpose. Here is how we welcome you into our world.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/experience"
              className="group inline-flex items-center gap-2 bg-ink px-5 py-3 text-leaf text-xs font-medium tracking-widest transition-all hover:bg-bark shadow-sm"
            >
              <span>Explore The Experience</span>
              <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">⟶</span>
            </Link>
            <Link
              href="/private-viewing"
              className="script inline-flex items-center gap-1.5 border border-earth/60 bg-leaf/90 px-4 py-3 text-bark text-xs tracking-wider transition-all hover:border-earth hover:bg-ink hover:text-leaf shadow-sm"
            >
              <span>✦ Book Private Consultation</span>
            </Link>
          </div>
        </div>

        <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-12">
          {OFFERINGS.map(({ title, body }, idx) => (
            <li key={title} className="relative rounded-sm border border-earth/20 bg-leaf/60 p-8 transition-all hover:border-earth/40 hover:bg-leaf hover:shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <Lozenge className="h-2.5 w-2.5 text-earth" />
                <span className="font-mono text-xs text-ink/40">0{idx + 1}</span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl text-bark">{title}</h3>
              <p className="mt-4 text-sm leading-relaxed text-ink/75">{body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
