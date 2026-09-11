import { Hero } from "@/components/Hero";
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
      {/* Hero section with video & typography (kept clean without miniatures as requested) */}
      <Hero />

      {/* 1. Our Collections — the arcade of four featured shelves */}
      <CollectionArches />

      {/* 2. The Experience — the way in to visiting and commissioning */}
      <ExperienceIntro />

      {/* 3. The House — Everything here begins as a story */}
      <House />

      {/* 4. Heritage Indic Craftsmanship Pillars */}
      <ValuePillars />

      {/* 5. House Distinctions & Milestones (Horizontal Scrolling) */}
      <Achievements achievements={achievements} />

      {/* 6. Atelier Dispatches & Exhibitions */}
      <NewsIntro news={news} />

      {/* 7. Our Stores — Salons & showrooms seamlessly combined with above section */}
      <Stores />

      <Grain />
    </main>
  );
}
