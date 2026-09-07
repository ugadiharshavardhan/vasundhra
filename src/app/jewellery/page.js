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
        <div className="mx-auto max-w-[84rem] px-4 pb-2 pt-12 sm:px-8 sm:pt-16 md:pt-20 lg:pt-28 lg:px-10">
          <h1 className="max-w-[16ch] text-display leading-[1.02]">Jewellery</h1>
        </div>
      </section>

      {/* ── the book ──────────────────────────────────────────────────────
          The categories sit above it and re-bind it: choosing one changes
          what the book holds and what the index under it lists, together.
          PlateBrowser carries the frame, that index, the detail dialog, and
          the Request Details form any of them opens.

          The section names itself for a screen reader rather than printing a
          heading. The book explains itself the moment it is looked at, and a
          heading plus a paragraph explaining it were two blocks of type
          standing between the reader and the one control they need. */}
      <section
        id="sketchbook"
        aria-label="The archival sketchbook"
        className="scroll-mt-[var(--header-h)] bg-paper pb-12 pt-6 sm:pb-16 sm:pt-10 lg:pb-28 lg:pt-16"
      >
        <PlateBrowser
          plates={plates}
          group="jewellery"
          categories={categories}
          tabsLabel="Choose a jewellery category"
        />
      </section>
    </main>
  );
}
