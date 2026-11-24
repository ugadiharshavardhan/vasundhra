import { getSiteSettings } from "@/lib/siteSettings";
import { Hero } from "@/components/Hero";
import { JewelsInMotion } from "@/components/JewelsInMotion";
import { FamilyLegacy } from "@/components/FamilyLegacy";
import { GalleryIntro } from "@/components/GalleryIntro";
import { NewsIntro } from "@/components/NewsIntro";
import { Stores } from "@/components/Stores";
import { Grain } from "@/components/Folio";
import { getPlates } from "@/lib/jewellery";
import { getNews } from "@/lib/news";
import { getSchemes } from "@/lib/schemes";
import { PlansPreview } from "@/components/PlansPreview";

export default async function Home() {
  /* The gallery preview uses the catalogue itself, read
     the way the Gallery route reads it, so the preview and catalogue share the same photographs. The read is cached
     for an hour and is already made for the Jewellery, Wedding and Gallery
     routes, so it costs nothing here that it does not cost there. */
  const [news, schemes, plates, settings] = await Promise.all([getNews(), getSchemes(), getPlates(), getSiteSettings()]);

  return (
    // One sheet under every section: the grounds, plates and grain are laid
    // in it by each section (see components/Folio.jsx). Its own colour is
    // the first section's tone, so the first wash has nothing to show.
    <main className="folio bg-paper">
      {/* The masthead: the house drawn, with the words beside it */}
      <Hero settings={settings} />

      {/* Three collection films play together while in view */}
      <JewelsInMotion heading={settings.collections_heading} settings={settings} />

      {/* The family and the founders */}
      <FamilyLegacy />

      {/* 7. The salon archive: what the house has made, ahead of
             where to go and see it */}
      <GalleryIntro plates={plates} />

      {/* 8. Atelier Dispatches & Exhibitions */}
      <NewsIntro news={news} />

      {/* A concise introduction to the house purchase plans */}
      <PlansPreview schemes={schemes} />

      {/* 9. Our Stores: the three salons' details, side by side */}
      <Stores />

      <Grain />
    </main>
  );
}
