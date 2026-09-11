import { Ground, TONE } from "./Folio";

/* The four marks are drawn in the house's own vocabulary rather than taken
   from an icon set: a jhumka, an uncut polki in its setting, a chhatri and
   a paisley, each a single-weight ink line like the rest of the page's
   line-art. They sit in a medallion with a milgrain ring, the beaded edge
   a goldsmith raises round a setting. */
const MOTIFS = {
  jhumka: (
    <>
      <circle cx="16" cy="4.6" r="1.9" />
      <path d="M16 6.5v2" />
      <path d="M16 8.5l2.1 2.2L16 12.9l-2.1-2.2Z" />
      <path d="M9.2 21.6C9.2 16.9 12.2 13.9 16 13.9s6.8 3 6.8 7.7Z" />
      <path d="M11.3 18.9c3-1 6.4-1 9.4 0" />
      <path d="M8.2 21.6h15.6" />
      <path d="M10.4 21.6v2.3M13.2 21.6v2.8M16 21.6v3.3M18.8 21.6v2.8M21.6 21.6v2.3" />
      <circle cx="10.4" cy="24.8" r=".9" />
      <circle cx="13.2" cy="25.3" r=".9" />
      <circle cx="16" cy="25.8" r=".9" />
      <circle cx="18.8" cy="25.3" r=".9" />
      <circle cx="21.6" cy="24.8" r=".9" />
    </>
  ),
  polki: (
    <>
      <circle cx="16" cy="16" r="11.2" strokeDasharray="0 2.2" strokeWidth="1.5" />
      <path d="M11 13.5 15 9.5l5.5 1 2 5-2.5 5.5-6 1-4-4Z" />
      <path d="M13.5 14l3-1.8 3 1.2.3 4.2-3.6 1.8-3.2-1.8Z" />
      <path d="M11 13.5l2.5.5M15 9.5l1.5 2.7M20.5 10.5l-1 2.9M22.5 15.5l-2.7 2.1M20 21l-3.8-1.6M14 22l-1-4.4M10 18l3-.4" />
    </>
  ),
  chhatri: (
    <>
      <path d="M16 3.2v2.2" />
      <circle cx="16" cy="6.4" r="1" />
      <path d="M10.2 13.4c0-3 3.2-4.1 5.8-6 2.6 1.9 5.8 3 5.8 6" />
      <path d="M8 13.4h16l1 1.8H7Z" />
      <path d="M10 25v-5.5c0-2 2-3 3-3.2 1 .2 3 1.2 3 3.2V25" />
      <path d="M16 19.5c0-2 2-3 3-3.2 1 .2 3 1.2 3 3.2V25" />
      <path d="M6.5 25h19M7.6 27.3h16.8" />
    </>
  ),
  paisley: (
    <>
      <path d="M14 27.5c-5 0-8-4-8-8 0-4.5 3.5-7.5 7.5-7.5 3.5 0 5.5-2.5 6-5 .5-1.6-.3-2.8-1.5-2.5 4.5-.3 7.5 4 7.2 9.5-.4 7.5-5.4 13.5-11.2 13.5Z" />
      <path d="M14 24.5c-3 0-5-2.5-5-5 0-2.7 2.2-4.5 4.8-4.5 3.7 0 6.2-2.5 7.4-5.2 1.2 3.2.8 7.2-.7 10.2-1.3 2.7-3.7 4.5-6.5 4.5Z" />
      <circle cx="14" cy="19.6" r="1.5" />
      <circle cx="18.6" cy="16.8" r=".6" fill="currentColor" stroke="none" />
      <circle cx="17.4" cy="21.8" r=".6" fill="currentColor" stroke="none" />
    </>
  ),
};

const PILLARS = [
  { title: "Heirloom Craftsmanship", desc: "Built to last generations", motif: "jhumka" },
  { title: "Authentic Materials", desc: "Uncut, natural stones", motif: "polki" },
  { title: "Timeless Designs", desc: "Inspired by Indic heritage", motif: "chhatri" },
  { title: "Personalised Experience", desc: "Crafted around your story", motif: "paisley" },
];

function Medallion({ motif }) {
  return (
    <span className="relative mb-3 flex h-14 w-14 items-center justify-center text-earth transition-transform duration-300 hover:scale-110 motion-reduce:transition-none motion-reduce:hover:scale-100">
      {/* the setting: a gold rule, and a milgrain ring inside it */}
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 56 56"
        className="absolute inset-0 h-full w-full text-gold"
        fill="none"
        stroke="currentColor"
      >
        <circle cx="28" cy="28" r="27" strokeWidth="1" opacity=".75" />
        <circle
          cx="28"
          cy="28"
          r="24"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray="0 3.14"
          opacity=".7"
        />
        <path d="M28 .8l1.6 1.8L28 4.4l-1.6-1.8ZM28 51.6l1.6 1.8-1.6 1.8-1.6-1.8Z" strokeWidth=".9" />
      </svg>
      <span aria-hidden="true" className="absolute inset-[7px] rounded-full bg-[#f6ead3]/70" />
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 32 32"
        className="relative h-9 w-9"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {MOTIFS[motif]}
      </svg>
    </span>
  );
}

/* The band between the arcade and the House. It has no block of its own:
   it stands on the folio's wash from the arcade's champagne into the
   House's ivory, and is set off only by gold hairlines. */
export function ValuePillars() {
  return (
    <section aria-label="Our Craftsmanship Pillars" className="relative py-8 sm:py-10">
      <Ground tone={TONE.pillars} />
      <div className="mx-auto max-w-[84rem] px-4 sm:px-8 lg:px-10">
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4 md:gap-8 lg:divide-x lg:divide-gold/35">
          {PILLARS.map(({ title, desc, motif }) => (
            <div key={title} className="flex flex-col items-center text-center px-2 sm:px-4">
              <Medallion motif={motif} />
              <h3 className="text-xs sm:text-sm text-ink">
                {title}
              </h3>
              <p className="line-clamp-2 mt-1 text-[0.72rem] sm:text-xs text-soft">
                {desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
