import { Tales } from "@/components/Tales";
import { FacetRule } from "@/components/Ornaments";
import { PlateBrowser } from "@/components/PlateBrowser";
import { categoriesFor, getPlatesByGroup } from "@/lib/jewellery";

export const metadata = {
  title: "Jewellery",
  description:
    "Occasion, daily, baby and cocktail jewellery from the house, bound as one archival sketchbook — the photograph on one leaf and the workshop's specification on the other.",
};

export default async function JewelleryPage() {
  const plates = await getPlatesByGroup("jewellery");
  const categories = categoriesFor(plates);

  return (
    <main>
      <section className="bg-paper">
        <div className="mx-auto max-w-[84rem] px-6 pb-4 pt-20 sm:px-10 lg:pt-28">
          <h1 className="max-w-[16ch] text-display leading-[1.02]">Jewellery</h1>
          <p className="prose-line mt-10 max-w-[54ch] text-lede text-soft">
            Four categories, {plates.length} pieces. Every one carries the same
            five facts — metal, purity, gross and net weight, and what is set
            into it — so two pieces can actually be compared.
          </p>
          <FacetRule className="mt-16 max-w-[24rem] text-earth/55" />
        </div>
      </section>

      {/* ── the book ──────────────────────────────────────────────────────
          The categories sit above it and re-bind it: choosing one changes
          what the book holds and what the index under it lists, together.
          PlateBrowser carries the frame, that index, the detail dialog, and
          the Request Details form any of them opens. */}
      <section
        id="sketchbook"
        aria-labelledby="sketchbook-heading"
        className="scroll-mt-[var(--header-h)] border-t border-hairline bg-paper pb-20 lg:pb-28"
      >
        <div className="mx-auto max-w-[84rem] px-6 pt-20 sm:px-10 lg:pt-28">
          <h2 id="sketchbook-heading" className="max-w-[18ch] text-section leading-[1.1]">
            The archival sketchbook
          </h2>
          <p className="prose-line mt-5 max-w-[54ch] text-soft">
            Each spread carries the photograph on the left leaf and the
            specification on the right. Choose a category to re-bind the book,
            or open any plate from the index under it.
          </p>
        </div>

        <PlateBrowser
          plates={plates}
          group="jewellery"
          categories={categories}
          tabsLabel="Choose a jewellery category"
        />
      </section>

      <Tales heading="The four traditions" />
    </main>
  );
}
