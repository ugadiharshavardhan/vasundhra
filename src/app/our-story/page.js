import Link from "next/link";
import { FacetRule } from "@/components/Ornaments";
import { FamilySection } from "@/components/FamilySection";
import { FoundersSection } from "@/components/FoundersSection";
import { getFounders } from "@/lib/founders";
import { PARTICULARS } from "@/data/house";

export const metadata = {
  title: "Our Story",
  description:
    "The founding family, three decades of heirloom legacy, leadership directors, and archival craftsmanship particulars of Vasundhara Diamond Roof.",
};

const PILLARS = [
  {
    num: "I",
    tag: "Integrity of Gems",
    title: "Certified Natural Gemstones",
    body: "Every solitaire, uncut syndicate polki diamond, Zambian emerald, and Burmese ruby is ethically sourced, measured for authentic color and clarity, and accompanied by transparent documentation from premier gemmological laboratories.",
  },
  {
    num: "II",
    tag: "Direct Patronage",
    title: "Master Benchwork Without Intermediaries",
    body: "Patrons commission bespoke heirlooms directly from the directors and master karigars. What is agreed upon in archival gouache on paper is exactly what emerges from the gold flame — unadulterated craftsmanship built to endure generations.",
  },
  {
    num: "III",
    tag: "Regional Presence",
    title: "Private Sanctuaries Across the South",
    body: "Flagship spaces built as quiet private viewing sanctuaries in Hyderabad (Jubilee Hills), Vijayawada, and Visakhapatnam, welcoming families for bespoke bridal suites, archival sketchbook consultations, and generational redesigns.",
  },
];

export default async function OurStoryPage() {
  const founders = await getFounders();

  return (
    <main className="bg-paper min-h-screen">
      {/* ══════════════════════════════════════════════════════════════════════
          THE CHRONICLE MASTHEAD
          ══════════════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden border-b border-hairline/70 bg-paper">
        <div className="mx-auto max-w-[84rem] px-4 pb-12 pt-14 sm:px-8 sm:pb-16 sm:pt-20 md:pt-24 lg:px-10">
          <div className="max-w-[54rem]">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[0.68rem] uppercase tracking-[0.25em] text-earth bg-earth/10 px-2.5 py-0.5 border border-earth/20">
                Plate · The Archive
              </span>
              <span className="h-px w-8 bg-earth/40" />
              <span className="script text-xs text-soft">Chronicle of a House</span>
            </div>

            <h1 className="mt-4 text-display leading-[1.04] text-ink font-medium">
              Our Story
            </h1>
            <p className="mt-2 text-title text-[#9a6a3e] font-serif italic">
              Three Decades of Living Heirloom Craft
            </p>

            <p className="font-description text-base sm:text-lg text-soft mt-6 leading-relaxed max-w-[62ch]">
              For three decades, Vasundhara Diamond Roof has stood as an uncompromising
              sanctuary of royal heirloom craftsmanship across Andhra Pradesh and Telangana.
              Founded on the belief that jewelry is a living chronicle of family history rather
              than a transient adornment, every creation is drawn in gouache, shaped by
              master karigars, and certified with absolute gemstone integrity.
            </p>
          </div>

          {/* Archival Provenance Metric Ribbon */}
          <div className="mt-12 grid grid-cols-2 gap-4 border-t border-hairline/80 pt-8 sm:grid-cols-4 sm:gap-6 lg:mt-16">
            <div className="border-l-2 border-earth/50 pl-4">
              <p className="font-mono text-xl sm:text-2xl text-ink font-medium">1996</p>
              <p className="script text-xs text-soft mt-1">Founded in Hyderabad</p>
            </div>
            <div className="border-l-2 border-earth/50 pl-4">
              <p className="font-mono text-xl sm:text-2xl text-ink font-medium">03</p>
              <p className="script text-xs text-soft mt-1">Regional Private Salons</p>
            </div>
            <div className="border-l-2 border-earth/50 pl-4">
              <p className="font-mono text-xl sm:text-2xl text-ink font-medium">100%</p>
              <p className="script text-xs text-soft mt-1">Certified Natural Solitaires</p>
            </div>
            <div className="border-l-2 border-earth/50 pl-4">
              <p className="font-mono text-xl sm:text-2xl text-ink font-medium">Direct</p>
              <p className="script text-xs text-soft mt-1">Patronage with Karigars</p>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          1. THE THREE PILLARS (Heritage & Lineage)
          ══════════════════════════════════════════════════════════════════════ */}
      <section
        id="pillars"
        aria-labelledby="pillars-heading"
        className="border-b border-hairline/70 bg-leaf/25 py-14 sm:py-20 lg:py-24"
      >
        <div className="mx-auto max-w-[84rem] px-4 sm:px-8 lg:px-10">
          <div className="max-w-[48rem]">
            <p className="stamp text-faint">1. The Heritage</p>
            <h2
              id="pillars-heading"
              className="mt-3 text-section leading-[1.1] text-ink font-medium"
            >
              The Cornerstones of the House
            </h2>
            <p className="font-description mt-4 text-soft max-w-[56ch] leading-relaxed">
              Three steadfast commitments distinguishing Vasundhara commissions from commercial retail.
            </p>
          </div>

          <div className="mt-10 sm:mt-14 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8">
            {PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="relative flex flex-col justify-between border border-hairline/90 bg-paper p-6 sm:p-8 shadow-[0_4px_24px_rgba(0,0,0,0.02)] transition-all duration-300 hover:border-earth/60 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-hairline/60 pb-3">
                    <span className="font-mono text-xs uppercase tracking-widest text-earth">
                      Pillar {pillar.num}
                    </span>
                    <span className="script text-xs text-faint">{pillar.tag}</span>
                  </div>
                  <h3 className="mt-4 text-title text-ink font-display leading-snug">
                    {pillar.title}
                  </h3>
                  <p className="font-description mt-3 text-sm text-soft leading-relaxed">
                    {pillar.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          2. THE FAMILY (Featuring Founders Family Photo)
          ══════════════════════════════════════════════════════════════════════ */}
      <FamilySection showIndex={true} />

      {/* ══════════════════════════════════════════════════════════════════════
          3. THE FOUNDERS
          ══════════════════════════════════════════════════════════════════════ */}
      <FoundersSection founders={founders} index={3} />

      {/* ══════════════════════════════════════════════════════════════════════
          4. CRAFTSMANSHIP (The Particulars of the Method)
          ══════════════════════════════════════════════════════════════════════ */}
      <section
        id="craftsmanship"
        aria-labelledby="craftsmanship-heading"
        className="relative overflow-hidden bg-paper border-b border-hairline/70"
      >
        <div className="mx-auto max-w-[84rem] px-4 py-14 sm:px-8 sm:py-18 md:py-24 lg:px-10">
          <div className="max-w-[48rem]">
            <p className="stamp text-faint">4. The Craftsmanship</p>
            <h2
              id="craftsmanship-heading"
              className="mt-4 sm:mt-6 text-section leading-[1.1] text-ink font-medium"
            >
              The Particulars of the Method
            </h2>
            <p className="font-description mt-4 sm:mt-6 text-lede text-soft max-w-[56ch] leading-relaxed">
              Why the work is built to be reset rather than replaced. These are
              the four unwavering claims about method that govern every master
              goldsmith at Vasundhara.
            </p>
          </div>

          {/* Four Tenets of Method */}
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
            {PARTICULARS.map((item, idx) => (
              <div
                key={item.title}
                className="border border-hairline/80 bg-leaf/40 p-7 sm:p-8 transition-colors hover:border-earth/50"
              >
                <div className="flex items-center justify-between border-b border-hairline/60 pb-3">
                  <span className="font-mono text-xs uppercase tracking-widest text-earth">
                    Method 0{idx + 1}
                  </span>
                  <span className="script text-xs text-faint">Archival Standard</span>
                </div>
                <h3 className="mt-4 font-display text-title text-ink">
                  {item.title}
                </h3>
                <p className="font-description mt-3 text-sm sm:text-base text-soft leading-relaxed">
                  {item.body}
                </p>
              </div>
            ))}
          </div>

          <FacetRule className="my-14 max-w-[34rem] text-earth/45" />

          {/* Call to Action Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-8 border border-hairline/80 bg-leaf/70 p-8 sm:p-12 shadow-[0_8px_32px_rgba(43,39,33,0.06)]">
            <div className="max-w-xl">
              <span className="font-mono text-[0.68rem] uppercase tracking-widest text-earth bg-earth/10 px-2.5 py-0.5 border border-earth/20">
                Salon Consultation
              </span>
              <h3 className="mt-3 font-display text-title text-ink sm:text-2xl font-medium">
                Consult With Our Master Curators
              </h3>
              <p className="font-description mt-2 text-sm sm:text-base text-soft leading-relaxed">
                View our archival sketchbook pieces in person or schedule a bespoke
                heirloom redesign appointment at our private salons in Hyderabad, Vijayawada, or Visakhapatnam.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3.5 shrink-0">
              <Link
                href="/private-viewing"
                className="bg-ink px-6 py-3.5 text-xs tracking-wider text-leaf hover:bg-bark transition-colors uppercase font-mono shadow-sm"
              >
                Book Private Viewing
              </Link>
              <Link
                href="/jewellery"
                className="border border-hairline bg-paper px-6 py-3.5 text-xs tracking-wider text-ink hover:border-earth transition-colors uppercase font-mono"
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
