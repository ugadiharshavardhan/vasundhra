import { Branches } from "@/components/Branches";
import { FacetRule, Lozenge } from "@/components/Ornaments";

export const metadata = {
  title: "Experience",
  description:
    "Visiting the showroom, commissioning a piece, and caring for it afterwards — with stores in Hyderabad, Vijayawada and Visakhapatnam.",
};

/* TODO — confirm before publishing. These describe what a house of this kind
   ordinarily offers; they are not yet verified against what Vasundhara
   actually provides. Names, durations and terms all need the owner's word. */
const OFFERINGS = [
  {
    title: "Visit the showroom",
    body:
      "Pieces are best seen in person, under light that behaves like daylight. Come in and handle them; nothing is kept behind glass that cannot be brought out.",
  },
  {
    title: "Commission a piece",
    body:
      "Bring a stone, an heirloom to rework, or an occasion and a budget. The design is drawn before anything is cut, and you approve it before work begins.",
  },
  {
    title: "Care and restoration",
    body:
      "Settings loosen and gold wears thin — both are ordinary, and both are fixable. Bring a piece back whenever it needs checking.",
  },
];

export default function ExperiencePage() {
  return (
    <main>
      <section className="bg-paper">
        <div className="mx-auto max-w-[78rem] px-6 pb-4 pt-20 sm:px-10 lg:pt-28">
          <h1 className="max-w-[16ch] font-display text-display leading-[0.98] text-ink">Experience</h1>
          <p className="mt-10 max-w-[54ch] text-lede leading-relaxed text-ink/75">
            Buying jewellery of this kind is slow on purpose. Here is what that
            looks like from your side of the counter.
          </p>
          <div className="mt-8">
            <a
              href="/private-viewing"
              className="inline-flex items-center gap-2.5 bg-ink px-6 py-3 text-leaf font-medium text-xs tracking-widest transition-all hover:bg-bark shadow-sm"
            >
              <span>Book a Private Consultation</span>
              <span aria-hidden="true">→</span>
            </a>
          </div>
          <FacetRule className="mt-14 max-w-[22rem] text-earth/50" />
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto max-w-[78rem] px-6 pb-24 sm:px-10 lg:pb-32">
          <ol className="grid gap-14 lg:grid-cols-3 lg:gap-12">
            {OFFERINGS.map(({ title, body }) => (
              <li key={title}>
                <Lozenge className="h-2.5 w-2.5 text-earth" />
                <h2 className="mt-6 font-display text-title text-bark">{title}</h2>
                <p className="mt-4 max-w-[44ch] leading-relaxed text-ink/75">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Branches />
    </main>
  );
}
