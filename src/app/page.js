import { Hero } from "@/components/Hero";
import { CollectionsGrid } from "@/components/CollectionsGrid";
import { House } from "@/components/House";
import { FamilySection } from "@/components/FamilySection";
import { ValuePillars } from "@/components/ValuePillars";
import { GalleryIntro } from "@/components/GalleryIntro";
import { NewsIntro } from "@/components/NewsIntro";
import { Stores } from "@/components/Stores";
import { getFeaturedNews } from "@/lib/news";

export default async function Home() {
  const news = await getFeaturedNews(3);

  return (
    <main className="relative bg-paper">
      {/* Hero section with video & typography (kept clean without miniatures as requested) */}
      <Hero />

      {/* 1. Our Collections — Stories, Worn Beautifully with side miniature flora */}
      <CollectionsGrid />

      {/* 2. The House — Everything here begins as a story with arched jharokha frame & miniatures */}
      <House />

      {/* 3. The Kasaraneni Family and Custodians */}
      <FamilySection />

      {/* 4. Heritage Indic Craftsmanship Pillars */}
      <ValuePillars />

      {/* 5. The Salon Archive — A closer look at our world with peacock & lily */}
      <GalleryIntro />

      {/* 6. Atelier Dispatches & Exhibitions */}
      <NewsIntro news={news} />

      {/* 7. Our Stores — salon directions with single-line city tabs, horse rider, lady with parrot & floral garland */}
      <Stores />
    </main>
  );
}
