import { Hero } from "@/components/Hero";
import { CollectionArches } from "@/components/CollectionArches";
import { ExperienceIntro } from "@/components/ExperienceIntro";
import { House } from "@/components/House";
import { ValuePillars } from "@/components/ValuePillars";
import { NewsIntro } from "@/components/NewsIntro";
import { Stores } from "@/components/Stores";
import { getFeaturedNews } from "@/lib/news";

export default async function Home() {
  const news = await getFeaturedNews(2);

  return (
    <main className="relative bg-paper">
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

      {/* 5. Atelier Dispatches & Exhibitions (Newsroom) */}
      <NewsIntro news={news} />

      {/* 7. Our Stores — Salons & showrooms seamlessly combined with above section */}
      <Stores />
    </main>
  );
}
