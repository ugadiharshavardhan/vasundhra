import { Hero } from "@/components/Hero";
import { TraditionsStrip } from "@/components/TraditionsStrip";
import { House } from "@/components/House";
import { GalleryIntro } from "@/components/GalleryIntro";
import { Stores } from "@/components/Stores";

export default function Home() {
  return (
    <main>
      <Hero />
      {/* the house first, then what it makes */}
      <House />
      <TraditionsStrip />
      <GalleryIntro />
      <Stores />
    </main>
  );
}
