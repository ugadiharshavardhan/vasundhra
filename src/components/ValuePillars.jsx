import { Feather, Gem, Landmark, Mountain } from "lucide-react";

import { Ground, TONE } from "./Folio";

const PILLARS = [
  { title: "Heirloom Craftsmanship", desc: "Built to last generations", Icon: Gem },
  { title: "Authentic Materials", desc: "Uncut, natural stones", Icon: Mountain },
  { title: "Timeless Designs", desc: "Inspired by Indic heritage", Icon: Landmark },
  { title: "Personalised Experience", desc: "Crafted around your story", Icon: Feather },
];

/* The band between the House and the milestones. It has no block of its
   own: it stands on the folio's wash from the House's ivory down to the
   milestones' sandstone, and is set off only by gold hairlines. */
export function ValuePillars() {
  return (
    <section aria-label="Our Craftsmanship Pillars" className="relative py-8 sm:py-10">
      <Ground tone={TONE.pillars} />
      <div className="mx-auto max-w-[84rem] px-4 sm:px-8 lg:px-10">
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4 md:gap-8 lg:divide-x lg:divide-gold/35">
          {PILLARS.map(({ title, desc, Icon }) => (
            <div key={title} className="flex flex-col items-center text-center px-2 sm:px-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gold/10 ring-1 ring-gold/30 mb-3 text-earth transition-transform hover:scale-110 duration-300">
                <Icon aria-hidden="true" className="h-6 w-6" strokeWidth={1.4} />
              </div>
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
