import Link from "next/link";
import { Branches } from "@/components/Branches";
import { getBranches } from "@/lib/branches";
import { FacetRule } from "@/components/Ornaments";
import { WalkthroughFilm } from "@/components/WalkthroughFilm";
import { OFFERINGS } from "@/data/experience";

export const metadata = {
  title: "Experience",
  description:
    "Visiting the showroom, commissioning a piece, and caring for it afterwards, with stores in Hyderabad, Vijayawada and Visakhapatnam.",
};

export default async function ExperiencePage() {
  const branches = await getBranches();

  return (
    <main>
      <section className="bg-paper">
        <div className="mx-auto max-w-[78rem] px-4 pb-4 pt-12 sm:px-8 sm:pt-16 md:pt-20 lg:pt-28 lg:px-10">
          <h1 className="max-w-[16ch] font-display text-display leading-[0.98] text-earth">Experience</h1>
          <p className="line-clamp-2 mt-6 sm:mt-10 max-w-[54ch] text-lede leading-relaxed text-soft">
            Buying jewellery of this kind is slow on purpose. Here is what that
            looks like from your side of the counter.
          </p>
          <Link href="/private-viewing" className="rule-link script mt-6 sm:mt-10">
            Book a private consultation
          </Link>
          <FacetRule className="mt-10 sm:mt-14 max-w-[22rem] text-earth/55" />
        </div>
      </section>

      {/* the walk up to the salon, scrubbed by the scroll */}
      <WalkthroughFilm />

      <section className="bg-paper">
        <div className="mx-auto max-w-[78rem] px-4 pb-16 sm:px-8 lg:px-10 lg:pb-32">
          <ol className="grid gap-8 sm:gap-14 lg:grid-cols-3 lg:gap-12">
            {OFFERINGS.map(({ id, title, body }) => (
              <li key={id} className="border-t border-hairline pt-6 sm:pt-8">
                <h2 className="text-title leading-tight">{title}</h2>
                <p className="line-clamp-2 mt-3 sm:mt-4 max-w-[44ch] leading-relaxed text-soft">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Branches branches={branches} />
    </main>
  );
}
