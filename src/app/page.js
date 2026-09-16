import { Hero } from "@/components/Hero";
import { GardenWall } from "@/components/GardenWall";
import { CollectionArches } from "@/components/CollectionArches";
import { ExperienceIntro } from "@/components/ExperienceIntro";
import { House } from "@/components/House";
import { ValuePillars } from "@/components/ValuePillars";
import { Achievements } from "@/components/Achievements";
import { NewsIntro } from "@/components/NewsIntro";
import { Stores } from "@/components/Stores";
import { Grain } from "@/components/Folio";
import { getFeaturedNews } from "@/lib/news";
import { getAchievements } from "@/lib/achievements";

export default async function Home() {
  const [news, achievements] = await Promise.all([
    getFeaturedNews(2),
    getAchievements(),
  ]);

  return (
    // One sheet under every section: the grounds, plates and grain are laid
    // in it by each section (see components/Folio.jsx). Its own colour is
    // the first section's tone, so the first wash has nothing to show.
    <main className="folio bg-[#f3e5ce]">
      {/* The masthead: the house drawn, with the words beside it */}
      <Hero />

      {/* 1. The garden wall — three arches with a film playing in each */}
      <GardenWall />

      {/* 2. Our Collections — the arcade of four featured shelves */}
      <CollectionArches />

      {/* 3. Heritage Indic Craftsmanship Pillars */}
      <ValuePillars />

      {/* 4. The House — Everything here begins as a story */}
      <House />

      {/* 5. The Experience — the way in to visiting and commissioning */}
      {/* Hidden for now (kept in code, not removed) — client requested this
          section be off the landing page. */}
      <div className="hidden">
        <ExperienceIntro />
      </div>

      {/* 6. House Distinctions & Milestones (Horizontal Scrolling) */}
      <Achievements achievements={achievements} />

      {/* 7. Atelier Dispatches & Exhibitions */}
      <NewsIntro news={news} />

      {/* 8. Our Stores — Salons & showrooms seamlessly combined with above section */}
      <Stores />

      <Grain />
    </main>
  );
}
