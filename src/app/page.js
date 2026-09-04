import { Hero } from "@/components/Hero";
import { TraditionsStrip } from "@/components/TraditionsStrip";
import { House } from "@/components/House";
import { ExperienceIntro } from "@/components/ExperienceIntro";
import { GalleryIntro } from "@/components/GalleryIntro";
import { NewsIntro } from "@/components/NewsIntro";
import { Stores } from "@/components/Stores";

export default function Home() {
  return (
    <main>
      <Hero />
      <TraditionsStrip />
      <House />
      <ExperienceIntro />
      <GalleryIntro />
      <NewsIntro />
      <Stores />
    </main>
  );
}
