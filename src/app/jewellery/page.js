import { CatalogueIntro } from "@/components/CatalogueIntro";
import { MiniatureGround } from "@/components/MiniatureBackdrop";
import { PlateBrowser } from "@/components/PlateBrowser";
import { categoriesFor, getPlatesByGroup } from "@/lib/jewellery";

export const metadata = {
  title: "Jewellery",
  description:
    "Occasion, daily, baby and cocktail jewellery from the house, bound as one archival sketchbook: the photograph on one leaf and the workshop's specification on the other.",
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
    <main className="folio bg-paper">
      {/* The home page's paper, with its miniatures at the edges fading
          into it, laid once for the whole page: the head of it has to carry
          on under the row of categories and the foot of it has to reach the
          footer, and neither fits inside any one of the sections below.

          `folio` makes the <main> the stacking context the miniatures are
          laid in, and clips them at the sides without opening a horizontal
          scrollbar. It is safe over the plate dialog, which is fixed: only a
          transform on an ancestor would clip that, and nothing here carries
          one. */}
      <MiniatureGround />

      <CatalogueIntro
        title="Jewellery"
        caption="Ornaments that carry stories"
        blurb="From royal courts to everyday rituals, discover jewellery inspired by India's timeless heritage."
      />

      {/* ── the book ──────────────────────────────────────────────────────
          The categories sit above it and re-bind it: choosing one changes
          what the book holds. PlateBrowser carries the frame, the detail
          dialog, and the Request Details form the book's leaf opens.

          The section names itself for a screen reader rather than printing a
          heading. The book explains itself the moment it is looked at, and a
          heading plus a paragraph explaining it were two blocks of type
          standing between the reader and the one control they need.

          The padding under the book is the room the miniatures at the foot
          of the page stand in before the footer. */}
      <section
        id="sketchbook"
        aria-label="The archival sketchbook"
        className="relative scroll-mt-[var(--header-h)] pb-24 pt-2 sm:pb-32 sm:pt-4 lg:pb-40 lg:pt-6"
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
