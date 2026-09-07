import { Hero } from "@/components/Hero";
import { GalleryRibbon } from "@/components/GalleryRibbon";
import { House } from "@/components/House";
import { GalleryIntro } from "@/components/GalleryIntro";
import { NewsIntro } from "@/components/NewsIntro";
import { Stores } from "@/components/Stores";
import { getFeaturedNews } from "@/lib/news";

export default async function Home() {
  const news = await getFeaturedNews(3);

  return (
    <main>
      <Hero />
      {/* The work, moving, before a word is said about it. */}
      <GalleryRibbon />
      {/* Then the house, then the archive it keeps */}
      <House />
      <GalleryIntro />
      {/* News and atelier dispatches above the store directions */}
      <NewsIntro news={news} />
      {/* Store directions & salons */}
      <Stores />
    </main>
  );
}
