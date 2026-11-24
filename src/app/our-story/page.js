import { Grain, Ground, TONE } from "@/components/Folio";
import { HeritageChapter } from "@/components/FamilyLegacy";
import { CraftsmanshipVideo } from "@/components/CraftsmanshipVideo";
import { getSiteSettings } from "@/lib/siteSettings";
import { getAchievements } from "@/lib/achievements";
import { getFounders } from "@/lib/founders";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Our Story",
  description: "The family and craftsmanship behind Vasundhara Diamond Roof, founded in Hyderabad in 1997.",
};

export default async function OurStoryPage() {
  const [settings, founders, achievements] = await Promise.all([getSiteSettings(), getFounders(), getAchievements()]);

  return (
    <main className="folio bg-paper">
      <h1 className="sr-only">Our story</h1>
      <HeritageChapter settings={settings} fullStory founders={founders} achievements={achievements} />
      <section id="craftsmanship" aria-labelledby="craftsmanship-heading" className="relative">
        <Ground tone={TONE.store} last />
        <div className="relative mx-auto max-w-[76rem] px-5 py-12 sm:px-10 sm:py-16 lg:px-14">
          <h2 id="craftsmanship-heading" className="mb-6 text-[clamp(1.75rem,3vw,2.75rem)] leading-tight text-earth">{settings.craftsmanship_heading}</h2>
          <CraftsmanshipVideo
            poster={settings.craftsmanship_poster}
            src={settings.craftsmanship_video}
            label="Vasundhara jewellery film"
            className="mx-auto aspect-video max-w-[58rem]"
          />
        </div>
      </section>
      <Grain />
    </main>
  );
}
