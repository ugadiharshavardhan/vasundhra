import { JewelleryGallery } from "@/components/JewelleryGallery";
import { GROUPS } from "@/data/jewelleryCatalogue";
import { categoriesFor, getPlates } from "@/lib/jewellery";

export const metadata = {
  title: "Gallery",
  description:
    "Every piece in the house, photographed: occasion, daily, baby and cocktail jewellery, and the wedding collection for the bride, the groom and the engagement.",
};

/* The photographs. The gallery reads the same catalogue as the Jewellery and
   Wedding pages, so its categories are theirs (Occasion, Daily, Baby and
   Cocktail; Bride, Groom and Engagement), and a piece added to either book
   in the dashboard is on this wall at the next visit. */
export default async function GalleryPage() {
  const plates = await getPlates();

  const groups = GROUPS.map((group) => ({
    id: group.id,
    label: group.label,
    categories: categoriesFor(plates.filter((plate) => plate.group === group.id)),
  })).filter((group) => group.categories.length);

  return (
    <main>
      <JewelleryGallery plates={plates} groups={groups} />
    </main>
  );
}
