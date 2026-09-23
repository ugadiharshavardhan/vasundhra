import { CatalogueIntro } from "@/components/CatalogueIntro";
import { MiniatureGround } from "@/components/MiniatureBackdrop";
import { PlateBrowser } from "@/components/PlateBrowser";
import { categoriesFor, getPlatesByGroup } from "@/lib/jewellery";

export const metadata = {
  title: "Wedding",
  description:
    "The wedding collection for the bride, the groom and the engagement, bound as one archival sketchbook, with the workshop's specification for every piece.",
};

/* The second heading the house sells under.

   It is the Jewellery page with a different three categories in it, and
   deliberately the same page rather than a variation on it: a visitor who
   learns how to read the book on one should not have to learn it again on
   the other, and one PlateBrowser means the two can never drift apart. The
   painted margins and the title block are shared for the same reason. */
export default async function WeddingPage({ searchParams }) {
  const sp = await searchParams;
  const category = sp?.category;
  const plates = await getPlatesByGroup("wedding");
  const categories = categoriesFor(plates);

  return (
    <main className="folio bg-paper">
      <MiniatureGround />

      <CatalogueIntro title="Wedding" caption="Jewels for the days a family remembers" />

      <section
        id="sketchbook"
        aria-label="The wedding sketchbook"
        className="relative scroll-mt-[var(--header-h)] pb-12 pt-0 sm:pb-16 sm:pt-0 lg:pb-20 lg:pt-1"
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
