import { Hero } from "@/components/Hero";
import { JewelsInMotion } from "@/components/JewelsInMotion";
import { ExperienceIntro } from "@/components/ExperienceIntro";
import { FamilyLegacy } from "@/components/FamilyLegacy";
import { NewsIntro } from "@/components/NewsIntro";
import { Stores } from "@/components/Stores";
import { Grain } from "@/components/Folio";
import { getFeaturedNews } from "@/lib/news";

export default async function Home() {
  const news = await getFeaturedNews(2);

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

      {/* 7. Atelier Dispatches & Exhibitions */}
      <NewsIntro news={news} />

      {/* 8. Our Stores: the three salons' details, side by side */}
      <Stores />

      <Grain />
    </main>
  );
}
