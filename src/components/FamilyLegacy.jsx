import { RevealWords } from "./RevealWords";
import Image from "next/image";
import Link from "next/link";
import { Ground, TONE } from "./Folio";
import { canOptimize } from "@/lib/imageUrl";
import { getSiteSettings } from "@/lib/siteSettings";

const FAMILY_PHOTO = "/our-story/family.jpeg";

export function HeritageChapter({ settings, fullStory = false, founders = [], achievements = [] }) {
  const photo = settings?.family_photo || FAMILY_PHOTO;
  const alt = settings?.family_photo_alt || "The Kasaraneni family in a group portrait";

  return (
    <section id="family" aria-labelledby="family-heading" className="relative scroll-mt-[var(--header-h)]">
      <Ground tone={TONE.heritage} />
      <div className={fullStory ? "relative mx-auto max-w-[76rem] px-5 py-10 sm:px-10 sm:py-14 lg:px-14" : "relative mx-auto max-w-[84rem] px-5 py-14 sm:px-10 sm:py-20 lg:px-14 lg:py-24"}>
        <div className="grid items-center gap-7 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16">
          <div data-house-reveal="heading" className="lg:order-2">
            <p className="stamp text-bark">{fullStory ? "Hyderabad · Since 1997" : "Our story"}</p>
            <h2 id="family-heading" className={fullStory ? "mt-3 max-w-[23ch] text-[clamp(1.6rem,2.45vw,2.15rem)] leading-[1.15] tracking-[-0.02em]" : "mt-3 text-[clamp(2.25rem,4.3vw,3.85rem)] leading-[1.02] tracking-[-0.025em]"}>
              <RevealWords text={fullStory ? settings?.heritage_heading || "Tradition, with room for your own expression." : "Jewellery is personal. So is our approach."} />
            </h2>
            <p className={fullStory ? "mt-5 max-w-[42ch] text-lg leading-[1.75] text-ink/80" : "mt-5 max-w-[42ch] border-t border-gold/55 pt-5 text-[clamp(1.05rem,1.6vw,1.28rem)] leading-relaxed text-ink/80"}>
              {fullStory
                ? settings?.heritage_description || "A familiar form or a detail that reminds you of home can make a piece feel like yours. Our collections carry those connections forward."
                : "Founded in Hyderabad in 1997, Vasundhara makes jewellery for the traditions, celebrations and small details that make it personal."}
            </p>
            {!fullStory && (
              <Link href="/our-story#family" className="salon-text-link mt-3 text-bark">
                Discover our story <span aria-hidden="true">↗</span>
              </Link>
            )}

          </div>
          <figure data-house-reveal="portrait" className="lg:order-1">
            <div className="house-heritage-frame relative aspect-[1339/1174] border border-gold/35 bg-leaf/35">
              <Image
                src={photo}
                alt={alt}
                fill
                sizes="(min-width: 1024px) 38rem, 92vw"
                unoptimized={!canOptimize(photo)}
                className="object-contain"
              />
            </div>
            <figcaption className="mt-3 text-sm text-ink/75">The Kasaraneni family</figcaption>
          </figure>
        </div>

        {founders.length > 0 && (
          <div className="mt-9 border-t border-gold/45 pt-7 sm:mt-12">
            <h3 className="text-2xl text-earth">The people behind Vasundhara</h3>
            <ul className="mt-4 grid grid-cols-1 gap-x-7 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
              {founders.map((person) => (
                <li key={person.id ?? person.name} className="border-b border-gold/35 py-3">
                  <h4 className="text-lg leading-snug text-ink">{person.name}</h4>
                  {person.role && <p className="mt-2 text-base leading-relaxed text-ink/80">{person.role}</p>}
                </li>
              ))}
            </ul>
          </div>
        )}

        {fullStory && achievements.length > 0 && (
          <div id="milestones" className="mt-10 scroll-mt-[var(--header-h)] border-t border-gold/45 pt-7 sm:mt-14">
            <p className="stamp text-bark">A journey of distinction</p>
            <h3 className="mt-3 text-[clamp(1.6rem,2.6vw,2.2rem)] text-earth">Milestones of the House</h3>
            <ol className="mt-7 grid gap-x-9 gap-y-7 sm:grid-cols-2">
              {achievements.map((milestone) => (
                <li data-house-milestone key={milestone.id || milestone.title} className="border-t border-gold/40 pt-5">
                  <p className="text-3xl text-earth/85">{milestone.highlight}</p>
                  <h4 className="mt-3 max-w-[34ch] text-lg leading-snug text-earth">{milestone.title}</h4>
                  <p className="mt-3 max-w-[52ch] text-base leading-[1.75] text-ink/80">{milestone.description}</p>
                </li>
              ))}
            </ol>
          </div>
        )}


      </div>
    </section>
  );
}

export async function FamilyLegacy() {
  const settings = await getSiteSettings();
  return <HeritageChapter settings={settings} />;
}
