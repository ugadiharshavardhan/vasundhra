import Image from "next/image";
import Link from "next/link";
import { Crest } from "@/components/Logo";
import { FacetRule } from "@/components/Ornaments";
import { getFounders } from "@/lib/founders";
import { PARTICULARS } from "@/data/house";

export const metadata = {
  title: "Our Story",
  description:
    "The business philosophy, the founding family, the leadership roster, and the archival craftsmanship particulars of Vasundhara Diamond Roof.",
};

export default async function OurStoryPage() {
  const founders = await getFounders();

  return (
    <main className="bg-paper min-h-screen">
      {/* ── Masthead ── */}
      <section className="bg-paper border-b border-hairline/60">
        <div className="mx-auto max-w-[84rem] px-4 pb-8 pt-12 sm:px-8 sm:pt-16 md:pt-20 lg:pt-24 lg:px-10">
          <p className="stamp text-faint">The Chronicle</p>
          <h1 className="mt-3 max-w-[16ch] text-display leading-[1.02]">Our story</h1>
          <p className="prose-line mt-6 max-w-[48rem] text-lede text-soft">
            A house built upon familial stewardship, unhurried craftsmanship, and
            heirloom pieces engineered to endure across generations.
          </p>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          1. ABOUT THEIR BUSINESS
          ══════════════════════════════════════════════════════════════════════ */}
      <section
        id="business"
        aria-labelledby="business-heading"
        className="relative overflow-hidden bg-paper border-b border-hairline"
      >
        <Crest
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 top-1/2 hidden h-[26rem] w-auto -translate-y-1/2 text-earth/[0.05] lg:block"
        />

        <div className="relative mx-auto max-w-[84rem] px-4 py-14 sm:px-8 sm:py-18 md:py-24 lg:px-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16 items-start">
            <div className="lg:col-span-6">
              <p className="stamp text-faint">1. The Business</p>
              <h2
                id="business-heading"
                className="mt-4 sm:mt-6 text-section leading-[1.1]"
              >
                An Archival Atelier, Built Upon Trust
              </h2>

              <p className="prose-line mt-6 text-lede text-soft">
                Vasundhara Diamond Roof operates as a high jewellery institution rather
                than a commercial retail chain. The business was founded on a singular
                conviction: that fine jewellery in India belongs to the legacy of the
                temple, the royal court, and the master goldsmith&apos;s bench.
              </p>

              <p className="prose-line mt-4 text-soft">
                We reject mass-market production lines and transient trends. Every collection
                begins as an archival sketchbook plate, rendered in limited, bespoke editions
                where stones are sourced with strict gemmological provenance, certified by
                premier international and national laboratories, and mounted in BIS 916
                hallmarked gold.
              </p>

              <p className="prose-line mt-4 text-soft">
                With landmark salons in Jubilee Hills (Hyderabad), MG Road (Vijayawada), and
                Facor Layout (Visakhapatnam), our commercial footprint has expanded with
                sustainable restraint. Our patrons meet directly with the family and master
                gemmologists, ensuring lifelong relationships built on accountability and trust.
              </p>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div className="border border-hairline bg-leaf/40 p-6 sm:p-8">
                <span className="font-mono text-xs uppercase tracking-wider text-earth">
                  Pillar I · Pure Provenance
                </span>
                <h3 className="mt-2 text-title text-ink font-serif">Certified Natural Gems</h3>
                <p className="mt-2 text-sm text-soft leading-relaxed">
                  Every solitaire, uncut polki diamond, emerald, and ruby is ethically sourced,
                  measured for authentic color and clarity, and accompanied by transparent documentation.
                </p>
              </div>

              <div className="border border-hairline bg-leaf/40 p-6 sm:p-8">
                <span className="font-mono text-xs uppercase tracking-wider text-earth">
                  Pillar II · Direct Patronage
                </span>
                <h3 className="mt-2 text-title text-ink font-serif">No Intermediaries</h3>
                <p className="mt-2 text-sm text-soft leading-relaxed">
                  Patrons commission pieces directly from the directors and master karigars.
                  What is agreed upon on paper is what emerges from the gold flame.
                </p>
              </div>

              <div className="border border-hairline bg-leaf/40 p-6 sm:p-8">
                <span className="font-mono text-xs uppercase tracking-wider text-earth">
                  Pillar III · Salons Across Andhra & Telangana
                </span>
                <h3 className="mt-2 text-title text-ink font-serif">A Permanent Regional Presence</h3>
                <p className="mt-2 text-sm text-soft leading-relaxed">
                  Flagship spaces built as quiet private viewing sanctuaries in Hyderabad,
                  Vijayawada, and Visakhapatnam for bespoke bridal and heirloom consultations.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          2. THE FAMILY (Featuring Founders Family Photo)
          ══════════════════════════════════════════════════════════════════════ */}
      <section
        id="family"
        aria-labelledby="family-heading"
        className="relative overflow-hidden bg-paper border-b border-hairline"
      >
        <Crest
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 top-1/2 hidden h-[26rem] w-auto -translate-y-1/2 text-earth/[0.05] lg:block"
        />

        <div className="relative mx-auto max-w-[84rem] px-4 py-14 sm:px-8 sm:py-18 md:py-24 lg:px-10">
          <div className="mx-auto max-w-[48rem] text-center">
            <p className="stamp text-faint">2. The Family</p>
            <h2
              id="family-heading"
              className="mt-4 sm:mt-6 text-section leading-[1.1]"
            >
              Generations Bound by Precious Artistry
            </h2>
            <p className="prose-line mt-6 text-lede text-soft text-center mx-auto">
              Vasundhara is family-run, and the difference shows in what the
              house refuses to do rather than in what it advertises. Nothing
              enters a collection because it will sell quickly. Nothing is
              finished to a standard that only survives the first wearing.
            </p>
          </div>

          {/* ── The Family Founders Photograph ── */}
          <div className="mt-10 sm:mt-14 max-w-[68rem] mx-auto">
            <div className="relative overflow-hidden border border-hairline/80 bg-leaf p-3 sm:p-5 shadow-[0_18px_40px_-20px_rgba(43,39,33,0.15)]">
              <div className="relative aspect-[3/2] w-full overflow-hidden bg-tan border border-hairline/50">
                <Image
                  src="/Vasundhara4977.webp"
                  alt="The Kasaraneni family — founders of Vasundhara Diamond Roof"
                  fill
                  priority
                  sizes="(min-width: 1280px) 68rem, (min-width: 1024px) 90vw, 100vw"
                  className="object-cover transition-transform duration-700 hover:scale-[1.01]"
                />
              </div>

              {/* Museum archival caption bar */}
              <div className="mt-4 sm:mt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-t border-hairline/60 pt-3 sm:pt-4 text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-[0.68rem] uppercase tracking-widest text-earth bg-earth/10 px-2 py-0.5">
                    Plate · The Custodians
                  </span>
                  <span className="font-medium text-ink">
                    The Kasaraneni Family
                  </span>
                </div>
                <p className="script text-soft text-xs sm:text-right">
                  Photographed together at the Jubilee Hills Salon, Hyderabad
                </p>
              </div>
            </div>
          </div>

          <div className="mx-auto max-w-[48rem] mt-10 sm:mt-12 text-center">
            <p className="prose-line text-soft">
              The salons in Hyderabad, Vijayawada and Visakhapatnam are run by
              the same people who commission the work, which is why a piece can
              be brought back years later and be recognised — not from a record,
              but by the person who watched it being made.
            </p>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          3. THE FOUNDERS
          ══════════════════════════════════════════════════════════════════════ */}
      {founders.length > 0 && (
        <section
          id="founders"
          aria-labelledby="founders-heading"
          className="border-b border-hairline bg-paper"
        >
          <div className="mx-auto max-w-[84rem] px-4 py-14 sm:px-8 sm:py-18 md:py-24 lg:px-10">
            <div className="max-w-[48rem]">
              <p className="stamp text-faint">3. The Founders</p>
              <h2
                id="founders-heading"
                className="mt-4 sm:mt-6 max-w-[20ch] text-section leading-[1.1]"
              >
                The People the House Answers To
              </h2>
              <p className="prose-line mt-4 sm:mt-6 text-soft">
                Four offices — commerce, brand, operations, and design — held
                by the people who run the house rather than by anyone
                appointed to represent it. A piece brought back years later is
                recognised by one of them.
              </p>
            </div>

            <ol className="mt-10 border-t border-hairline lg:mt-16">
              {founders.map((person, idx) => (
                <li
                  key={person.name}
                  className="grid gap-x-10 gap-y-5 border-b border-hairline py-8 sm:py-10 lg:grid-cols-12 lg:py-12"
                >
                  <p className="stamp text-faint lg:col-span-2">
                    <span className="figures">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    {person.rank ? ` · ${person.rank}` : ""}
                  </p>

                  <div className="lg:col-span-4">
                    {person.image && (
                      <div className="relative mb-5 aspect-[4/5] w-full max-w-[16rem] bg-tan">
                        <Image
                          src={person.image}
                          alt={person.alt ?? person.name}
                          fill
                          unoptimized
                          sizes="(min-width: 1024px) 16rem, 60vw"
                          className="object-cover"
                        />
                      </div>
                    )}
                    <h3 className="max-w-[22ch] text-title leading-tight">
                      {person.name}
                    </h3>
                    <p className="script mt-3 text-earth">{person.role}</p>
                  </div>

                  <p className="prose-line max-w-[58ch] text-soft lg:col-span-6">
                    {person.body}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          4. CRAFTSMANSHIP
          ══════════════════════════════════════════════════════════════════════ */}
      <section
        id="craftsmanship"
        aria-labelledby="craftsmanship-heading"
        className="relative overflow-hidden bg-paper"
      >
        <div className="mx-auto max-w-[84rem] px-4 py-14 sm:px-8 sm:py-18 md:py-24 lg:px-10">
          <div className="max-w-[48rem]">
            <p className="stamp text-faint">4. The Craftsmanship</p>
            <h2
              id="craftsmanship-heading"
              className="mt-4 sm:mt-6 text-section leading-[1.1]"
            >
              The Particulars of the Method
            </h2>
            <p className="prose-line mt-4 sm:mt-6 text-lede text-soft">
              Why the work is built to be reset rather than replaced. These are
              the four unwavering claims about method that govern every master
              goldsmith at Vasundhara.
            </p>
          </div>

          {/* Four Tenets of Method */}
          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-12">
            {PARTICULARS.map((item, idx) => (
              <div
                key={item.title}
                className="border border-hairline bg-leaf/30 p-8 transition-colors hover:border-earth/50"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs uppercase tracking-widest text-earth">
                    Principle 0{idx + 1}
                  </span>
                </div>
                <h3 className="mt-3 font-serif text-title text-ink">
                  {item.title}
                </h3>
                <p className="prose-line mt-4 text-sm sm:text-base text-soft leading-relaxed">
                  {item.body}
                </p>
              </div>
            ))}
          </div>

          <FacetRule className="my-14 max-w-[34rem] text-earth/45" />

          {/* Call to Action Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 border border-hairline bg-leaf/60 p-8 sm:p-12">
            <div>
              <p className="script text-earth">Experience the Heritage</p>
              <h3 className="mt-1 font-display text-title text-ink">
                Consult With Our Master Curators
              </h3>
              <p className="mt-2 text-sm text-soft max-w-lg">
                View our archival sketchbook pieces in person or schedule a bespoke
                heirloom redesign appointment at our private salons.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/private-viewing"
                className="bg-ink px-6 py-3 text-xs tracking-wider text-leaf hover:bg-bark transition-colors uppercase font-mono"
              >
                Book Private Viewing
              </Link>
              <Link
                href="/jewellery"
                className="border border-hairline bg-paper px-6 py-3 text-xs tracking-wider text-ink hover:border-earth transition-colors uppercase font-mono"
              >
                Browse Catalogue
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
