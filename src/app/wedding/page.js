import { CatalogueIntro } from "@/components/CatalogueIntro";
import { PaintedPage } from "@/components/MiniatureBackdrop";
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
   the other, and one PlateBrowser means the two can never drift apart. The
   painted margins and the title block are shared for the same reason. */
export default async function WeddingPage({ searchParams }) {
  /* See the note on the Jewellery page: same parameter, same reason. */
  const { category } = await searchParams;
  const plates = await getPlatesByGroup("wedding");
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
        title="Wedding"
        caption="Jewels for the days a family remembers"
        blurb="Bridal, groom and engagement pieces, made for the ceremonies they are worn to and kept long after."
      />

      {/* Named for a screen reader only — see the note on the same section
          in the Jewellery page, which also covers what the cutouts measure
          themselves against. */}
      <section
        id="sketchbook"
        aria-label="The wedding sketchbook"
        className="relative scroll-mt-[var(--header-h)] pb-[32vw] pt-2 sm:pb-[22vw] sm:pt-4 lg:pb-[24vw] lg:pt-6"
      >
        <div className="relative">
          <PlateBrowser
            plates={plates}
            group="wedding"
            categories={categories}
            tabsLabel="Choose a wedding collection"
            initialCategory={category}
          />
        </div>
      </section>
    </main>
  );
}
