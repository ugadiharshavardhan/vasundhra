import Link from "next/link";
import { Branches } from "@/components/Branches";
import { getBranches } from "@/lib/branches";
import { FacetRule } from "@/components/Ornaments";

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

export default async function ExperiencePage() {
  const branches = await getBranches();

  return (
    <main>
      <section className="bg-paper">
        <div className="mx-auto max-w-[78rem] px-4 pb-4 pt-12 sm:px-8 sm:pt-16 md:pt-20 lg:pt-28 lg:px-10">
          <h1 className="max-w-[16ch] font-display text-display leading-[0.98] text-earth">Experience</h1>
          <p className="mt-6 sm:mt-10 max-w-[54ch] text-lede leading-relaxed text-soft">
            Buying jewellery of this kind is slow on purpose. Here is what that
            looks like from your side of the counter.
          </p>
          <Link href="/private-viewing" className="rule-link script mt-6 sm:mt-10">
            Book a private consultation
          </Link>
          <FacetRule className="mt-10 sm:mt-14 max-w-[22rem] text-earth/55" />
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto max-w-[78rem] px-4 pb-16 sm:px-8 lg:px-10 lg:pb-32">
          <ol className="grid gap-8 sm:gap-14 lg:grid-cols-3 lg:gap-12">
            {OFFERINGS.map(({ title, body }) => (
              <li key={title} className="border-t border-hairline pt-6 sm:pt-8">
                <h2 className="text-title leading-tight">{title}</h2>
                <p className="mt-3 sm:mt-4 max-w-[44ch] leading-relaxed text-soft">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Branches branches={branches} />
    </main>
  );
}
