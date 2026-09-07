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
        <div className="mx-auto max-w-[84rem] px-4 pb-2 pt-12 sm:px-8 sm:pt-16 md:pt-20 lg:pt-28 lg:px-10">
          <h1 className="max-w-[16ch] text-display leading-[1.02]">Wedding</h1>
        </div>
      </section>

      {/* Named for a screen reader only — see the note on the same section in
          the Jewellery page. */}
      <section
        id="sketchbook"
        aria-label="The wedding sketchbook"
        className="scroll-mt-[var(--header-h)] bg-paper pb-12 pt-6 sm:pb-16 sm:pt-10 lg:pb-28 lg:pt-16"
      >
        <PlateBrowser
          plates={plates}
          group="wedding"
          categories={categories}
          tabsLabel="Choose a wedding collection"
        />
      </section>
    </main>
  );
}
