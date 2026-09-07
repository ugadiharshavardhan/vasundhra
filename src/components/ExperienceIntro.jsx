import Link from "next/link";

/* Three things the house does for a visitor. They are not steps — you can
   arrive at any of them first, and most people only ever want one — so the
   01 / 02 / 03 markers that used to number them have gone, along with the
   cards they were numbered inside. Three columns divided by a rule says the
   same thing and claims less. */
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
    <section
      id="experience"
      className="scroll-mt-[var(--header-h)] border-t border-hairline bg-paper"
    >
      <div className="mx-auto max-w-[84rem] px-4 py-12 sm:px-8 sm:py-16 md:py-20 lg:py-28 lg:px-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="max-w-[18ch] text-section leading-[1.1]">
              How a piece is chosen
            </h2>
            <p className="mt-4 sm:mt-5 max-w-[52ch] prose-line text-soft">
              Acquiring something of this weight is unhurried on purpose. Come
              in for any of the three, or all of them, in any order.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-x-8 gap-y-3 sm:gap-x-10 sm:gap-y-4">
            <Link href="/experience" className="rule-link script">
              The full experience
            </Link>
            <Link href="/private-viewing" className="rule-link script">
              Book a private viewing
            </Link>
          </div>
        </div>

        <ul className="mt-8 sm:mt-14 grid gap-6 sm:gap-10 border-t border-hairline pt-8 sm:pt-12 sm:grid-cols-2 lg:mt-20 lg:grid-cols-3 lg:gap-14">
          {OFFERINGS.map(({ title, body }) => (
            <li key={title}>
              <h3 className="text-title leading-tight">{title}</h3>
              <p className="mt-4 max-w-[42ch] text-[0.95rem] prose-line text-soft">
                {body}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
