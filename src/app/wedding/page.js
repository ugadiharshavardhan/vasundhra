import Link from "next/link";
import { FacetRule } from "@/components/Ornaments";
import { PlateBrowser } from "@/components/PlateBrowser";
import { categoriesFor, getPlatesByGroup } from "@/lib/jewellery";

export const metadata = {
  title: "Wedding",
  description:
    "The wedding collection — bride, groom and engagement — bound as one archival sketchbook, with the workshop's specification for every piece.",
};

/* The second heading the house sells under.

   It is the Jewellery page with a different three categories in it, and
   deliberately the same page rather than a variation on it: a visitor who
   learns how to read the book on one should not have to learn it again on
   the other, and one PlateBrowser means the two can never drift apart. */
export default async function WeddingPage() {
  const plates = await getPlatesByGroup("wedding");
  const categories = categoriesFor(plates);

  return (
    <main>
      <section className="bg-paper">
        <div className="mx-auto max-w-[84rem] px-6 pb-4 pt-20 sm:px-10 lg:pt-28">
          <h1 className="max-w-[16ch] text-display leading-[1.02]">Wedding</h1>
          <p className="prose-line mt-10 max-w-[54ch] text-lede text-soft">
            Three collections, {plates.length} pieces. What the bride wears,
            what the groom wears, and the ring that comes before both — each
            with the same five facts on its specification.
          </p>
          <FacetRule className="mt-16 max-w-[24rem] text-earth/55" />
        </div>
      </section>

      <section
        id="sketchbook"
        aria-labelledby="wedding-sketchbook-heading"
        className="scroll-mt-[var(--header-h)] border-t border-hairline bg-paper pb-20 lg:pb-28"
      >
        <div className="mx-auto max-w-[84rem] px-6 pt-20 sm:px-10 lg:pt-28">
          <h2
            id="wedding-sketchbook-heading"
            className="max-w-[18ch] text-section leading-[1.1]"
          >
            The wedding sketchbook
          </h2>
          <p className="prose-line mt-5 max-w-[54ch] text-soft">
            Bride, groom and engagement, bound as one book. Choose a collection
            to re-bind it, or open any plate from the index under it.
          </p>
        </div>

        <PlateBrowser
          plates={plates}
          group="wedding"
          categories={categories}
          tabsLabel="Choose a wedding collection"
        />
      </section>

      <section className="border-t border-hairline bg-paper">
        <div className="mx-auto max-w-[84rem] px-6 py-20 sm:px-10 lg:py-28">
          <h2 className="max-w-[22ch] text-title leading-tight">
            A wedding is commissioned, not bought off a shelf
          </h2>
          <p className="prose-line mt-4 max-w-[52ch] text-soft">
            Every piece here can be made to a measurement, a stone, or a
            drawing brought in. The fitting is where that starts.
          </p>
          <Link href="/private-viewing" className="rule-link script mt-8">
            Book a private viewing
          </Link>
        </div>
      </section>
    </main>
  );
}
