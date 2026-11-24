import { RevealWords } from "./RevealWords";
import Link from "next/link";
import { SalonArchiveCarousel } from "./SalonArchiveCarousel";
import { Ground, Motif, TONE } from "./Folio";

export function GalleryIntro({ plates = [] }) {
  const groups = Map.groupBy(plates.filter((plate) => plate.thumb), (plate) => plate.category);
  const items = [];
  // Interleave collections so each column shows a mix of the house's work.
  for (let index = 0; items.length < 24; index++) {
    const row = [...groups.values()].map((group) => group[index]).filter(Boolean);
    if (!row.length) break;
    for (const plate of row) {
      items.push({ image: plate.thumb, alt: plate.alt || plate.title, code: plate.code || plate.id });
    }
  }

  if (!items.length) return null;

  return (
    <section id="gallery" aria-labelledby="gallery-intro-heading" className="relative overflow-x-clip py-12 sm:py-20">
      <Ground tone={TONE.gallery} />
      <Motif
        name="rider"
        sketch
        flip
        opacity={0.48}
        sizes="12rem"
        className="bottom-0 -left-4 hidden w-[9rem] md:block xl:w-[12rem]"
      />
      <div className="relative mx-auto grid max-w-[84rem] items-center gap-8 px-4 sm:px-8 lg:grid-cols-[1fr_1.5fr] lg:gap-16 lg:px-10">
        <div data-house-reveal="heading">
          <p className="stamp text-bark">Discover Vasundhara</p>
          <h2 id="gallery-intro-heading" className="mt-3 text-[clamp(2.35rem,4vw,4rem)] leading-none">
            <RevealWords text="Find what feels like you." />
          </h2>
          <p className="mt-4 max-w-[35ch] text-lg leading-relaxed text-ink/80">Explore the forms, settings and details that draw you in. A familiar favourite, perhaps, or something you hadn’t imagined wearing.</p>
          <Link href="/jewellery" className="salon-text-link mt-4 text-earth">
            Explore all jewellery <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <SalonArchiveCarousel items={items} />
      </div>
    </section>
  );
}
