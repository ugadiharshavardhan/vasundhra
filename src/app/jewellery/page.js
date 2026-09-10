import { CatalogueIntro } from "@/components/CatalogueIntro";
import { PaintedPage } from "@/components/MiniatureBackdrop";
import { PlateBrowser } from "@/components/PlateBrowser";
import { categoriesFor, getPlatesByGroup } from "@/lib/jewellery";

export const metadata = {
  title: "Jewellery",
  description:
    "Occasion, daily, baby and cocktail jewellery from the house, bound as one archival sketchbook — the photograph on one leaf and the workshop's specification on the other.",
};

/* `searchParams` is read so the arcade on the home page can open this book
   on one shelf (/jewellery?category=occasion). Reading it makes the page
   render per request rather than once at build — the catalogue read behind
   it is still cached for an hour, so that costs a render and no round
   trip, and it buys a first paint that is already the right shelf instead
   of one that filters itself after hydration. */
export default async function JewelleryPage({ searchParams }) {
  const sp = await searchParams;
  const category = sp?.category;
  const plates = await getPlatesByGroup("jewellery");
  const categories = categoriesFor(plates);

  return (
    <main className="relative min-h-[calc(100vw*1626/967)] overflow-hidden bg-parchment">
      {/* The painting, drawn once for the whole page: the head of it
          has to carry on under the row of categories and the foot of it
          has to reach the footer's rule, and neither fits inside any one
          of the sections below.

          `overflow-hidden` is what lets the bands be laid edge to edge
          without opening a horizontal scrollbar. It is safe over the
          plate dialog, which is fixed: only a transform on an ancestor
          would clip that, and nothing here carries one.

          The minimum height is the plate's own proportion (967 × 1626),
          so on a wide screen the painting is never drawn wider than it
          was painted. */}
      <PaintedPage />

      <CatalogueIntro
        title="Jewellery"
        caption="Ornaments that carry stories"
        blurb="From royal courts to everyday rituals, discover jewellery inspired by India's timeless heritage."
      />

      {/* ── the book ──────────────────────────────────────────────────────
          The categories sit above it and re-bind it: choosing one changes
          what the book holds and what the index under it lists, together.
          PlateBrowser carries the frame, that index, the detail dialog, and
          the Request Details form any of them opens.

          The section names itself for a screen reader rather than printing a
          heading. The book explains itself the moment it is looked at, and a
          heading plus a paragraph explaining it were two blocks of type
          standing between the reader and the one control they need.

          The section is the box the cutouts are placed against: they take
          their top from the row of categories and their bottom from the end
          of the index, so both ends of the painting are pinned to the thing
          they stand beside rather than to a height read off the page. */}
      <section
        id="sketchbook"
        aria-label="The archival sketchbook"
        className="relative scroll-mt-[var(--header-h)] pb-[32vw] pt-2 sm:pb-[22vw] sm:pt-4 lg:pb-[24vw] lg:pt-6"
      >
        <div className="relative">
          <PlateBrowser
            plates={plates}
            group="jewellery"
            categories={categories}
            tabsLabel="Choose a jewellery category"
            initialCategory={category}
          />
        </div>
      </section>
    </main>
  );
}
