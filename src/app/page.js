import { Hero } from "@/components/Hero";
import { JewelsInMotion } from "@/components/JewelsInMotion";
import { ExperienceIntro } from "@/components/ExperienceIntro";
import { FamilyLegacy } from "@/components/FamilyLegacy";
import { GalleryIntro } from "@/components/GalleryIntro";
import { NewsIntro } from "@/components/NewsIntro";
import { Stores } from "@/components/Stores";
import { Grain } from "@/components/Folio";
import { getFeaturedNews } from "@/lib/news";
import { getPlates } from "@/lib/jewellery";

export default async function Home() {
  /* The archive the gallery section drifts is the catalogue itself, read
     the way the Gallery route reads it, so the wall on this page and the
     wall on that one are showing the same photographs. The read is cached
     for an hour and is already made for the Jewellery, Wedding and Gallery
     routes, so it costs nothing here that it does not cost there. */
  const [news, plates] = await Promise.all([getFeaturedNews(2), getPlates()]);

  return (
    // One sheet under every section: the grounds, plates and grain are laid
    // in it by each section (see components/Folio.jsx). Its own colour is
    // the first section's tone, so the first wash has nothing to show.
    <main className="folio bg-paper">
      {/* The masthead: the house drawn, with the words beside it */}
      <Hero />

      {/* Three films that play on hover (in view, on a phone) */}
      <JewelsInMotion />

      {/* 5. The Experience — the way in to visiting and commissioning */}
      {/* Hidden for now (kept in code, not removed) — client requested this
          section be off the landing page. */}
      <div className="hidden">
        <ExperienceIntro />
      </div>

      {/* 6. The family and the founders */}
      <FamilyLegacy />

      {/* 7. The salon archive, drifting: what the house has made, ahead of
             where to go and see it */}
      <GalleryIntro plates={plates} />

      {/* 8. Atelier Dispatches & Exhibitions */}
      <NewsIntro news={news} />

      {/* 9. Our Stores: the three salons' details, side by side */}
      <Stores />

      <Grain />
    </main>
  );
}
