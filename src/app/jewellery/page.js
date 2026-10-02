import { JewelleryGallery } from "@/components/JewelleryGallery";
import { getPlates } from "@/lib/jewellery";

export const metadata = {
  title: "Jewellery Archive | Vasundhara Diamond Roof",
  description:
    "Explore the salon archive of Vasundhara Diamond Roof: Bridal, Occasion, and Prêt fine jewellery handcrafted in certified gold, uncut polki, and diamonds.",
};

/* The Jewellery archive: renamed from Gallery.
   Categories strictly: All, Bridal, Occasion, Prêt.
   Supports ?category=bridal / ?category=occasion / ?category=pret via searchParams. */
export default async function JewelleryPage({ searchParams }) {
  const sp = await searchParams;
  const initialCategory = sp?.category || "all";
  const plates = await getPlates();

  return (
    <main>
      <JewelleryGallery plates={plates} initialCategory={initialCategory} />
    </main>
  );
}
