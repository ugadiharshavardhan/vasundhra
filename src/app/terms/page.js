import Link from "next/link";
import { Crest } from "@/components/Logo";
import { FacetRule } from "@/components/Ornaments";

export const metadata = {
  title: "Terms and Conditions",
  description:
    "The legal standards, commission policies, gemstone certifications, and lifetime craftsmanship agreements governing Vasundhara Diamond Roof.",
};

const SECTIONS = [
  {
    number: "01",
    title: "The Atelier & Royal Heritage Philosophy",
    body: (
      <>
        <p className="prose-line text-soft">
          Welcome to Vasundhara Diamond Roof. By accessing our salons in Jubilee Hills
          (Hyderabad), Vijayawada, and Visakhapatnam, or engaging with our digital
          sketchbooks and private consultation services, you agree to comply with and be
          bound by these terms of engagement.
        </p>
        <p className="prose-line mt-4 text-soft">
          Vasundhara operates as an archival jewellery house rather than a mass-market retail
          outlet. Every piece is created under strict artisanal benchmarks, using natural
          uncut diamonds (polki), certified brilliant-cut solitaires, precious emeralds,
          rubies, and hallmarked pure gold mounts.
        </p>
      </>
    ),
  },
  {
    number: "02",
    title: "Purity Standards, Hallmarking & Gemstone Certification",
    body: (
      <>
        <p className="prose-line text-soft">
          Every gold creation by the house carries the mandatory Bureau of Indian Standards
          (BIS) 916 Hallmark, indicating verified purity. Natural diamonds and precious
          coloured gemstones are accompanied by independent laboratory certifications (such
          as GIA, IGI, or authorized in-house gemmological dossiers).
        </p>
        <p className="prose-line mt-4 text-soft">
          Weights, gemstone caratages, and gold gross and net measures are documented with
          strict accuracy on our tax invoices and certificates of authenticity. Because natural
          gemstones and hand-cut polki slices possess unique internal inclusions and nuances,
          slight natural variations in colour, fire, and facet geometry are intrinsic marks of
          natural authenticity.
        </p>
      </>
    ),
  },
  {
    number: "03",
    title: "Bespoke Commissions & Custom Craftsmanship",
    body: (
      <>
        <p className="prose-line text-soft">
          A bespoke commission at Vasundhara begins as a drawing. Metal is never cast or cut
          until the client has formally reviewed and signed off on the archival sketch and
          selected gemstones.
        </p>
        <ul className="mt-4 list-disc pl-5 space-y-2 text-soft text-sm">
          <li>
            <strong className="text-ink">Drawings & Approvals:</strong> Once a bespoke design
            is finalized and approved by the patron, production commences in our master workshops.
          </li>
          <li>
            <strong className="text-ink">Resetting Heritage Heirlooms:</strong> When clients bring
            ancestral stones for restoration or resetting, stones are meticulously weighed, mapped,
            and catalogued in the patron&apos;s presence before work begins.
          </li>
          <li>
            <strong className="text-ink">Custom Commission Deposits:</strong> Due to the tailored
            nature of bespoke handcrafting, initial deposits allocated to custom raw material
            procurement are non-refundable once metalwork or stone-setting has started.
          </li>
        </ul>
      </>
    ),
  },
  {
    number: "04",
    title: "Private Salon Viewings & Consultations",
    body: (
      <>
        <p className="prose-line text-soft">
          Appointments booked for our private viewing salons in Hyderabad, Vijayawada, or
          Visakhapatnam are provided without obligation to purchase. However, the house reserves
          the right to reschedule consultations based on private room availability, security
          protocols, or master gemmologist schedules.
        </p>
        <p className="prose-line mt-4 text-soft">
          We maintain strict privacy protocols for high-net-worth patrons, royal family estates,
          and bridal parties desiring secluded viewing salons.
        </p>
      </>
    ),
  },
  {
    number: "05",
    title: "Lifetime Care, Cleaning & Resetting Promise",
    body: (
      <>
        <p className="prose-line text-soft">
          Under our foundational principle—<em>&ldquo;The stone is never trapped&rdquo;</em>—every
          setting is engineered so the gemstone can come out without damaging the stone or the
          mount. Nothing is glued shut and nothing is crimped beyond extraction.
        </p>
        <p className="prose-line mt-4 text-soft">
          We offer lifetime complimentary inspection, ultrasonic cleaning, and prong tightness
          checks on all authentic Vasundhara pieces at any of our salons. Any structural
          alterations, resizing, or heirloom redesigns will be quoted transparently at the
          prevailing gold and metal craft rates.
        </p>
      </>
    ),
  },
  {
    number: "06",
    title: "Pricing, Bullion Fluctuations & Invoicing",
    body: (
      <>
        <p className="prose-line text-soft">
          All high jewellery items are priced based on the prevailing market rate of gold and
          the specific certified valuation of diamonds and gemstones on the day of billing.
          Proforma quotes and bespoke estimates are valid for 48 hours unless explicitly
          extended in writing by the salon director.
        </p>
        <p className="prose-line mt-4 text-soft">
          All transactions are accompanied by official GST tax invoices compliant with national
          statutory frameworks. Government photo ID and PAN verification are mandatory for
          transactions exceeding statutory thresholds under Indian financial regulations.
        </p>
      </>
    ),
  },
  {
    number: "07",
    title: "Intellectual Property & Archival Sketchbooks",
    body: (
      <>
        <p className="prose-line text-soft">
          All sketchbook illustrations, jewellery motifs, architectural lockups, brand names,
          and product imagery published on this website and in our salons are the exclusive
          intellectual property of Vasundhara Diamond Roof. Reproduction, duplication, or
          commercial replication of our designs without express written consent from the
          Founders is strictly prohibited by law.
        </p>
      </>
    ),
  },
  {
    number: "08",
    title: "Governing Law & Legal Jurisdiction",
    body: (
      <>
        <p className="prose-line text-soft">
          These Terms and Conditions and all transactions conducted with the house are governed
          by and construed in accordance with the laws of India. Any legal dispute, arbitration,
          or claim arising shall be subject to the exclusive jurisdiction of the competent courts
          in Hyderabad, Telangana.
        </p>
      </>
    ),
  },
];

export default function TermsPage() {
  return (
    <main className="bg-paper min-h-screen">
      {/* ── Page Header ── */}
      <section className="border-b border-hairline bg-paper">
        <div className="mx-auto max-w-[84rem] px-4 pb-12 pt-12 sm:px-8 sm:pt-16 md:pt-20 lg:pt-24 lg:px-10">
          <div className="max-w-[48rem]">
            <p className="stamp text-faint">Legal & Institutional Standards</p>
            <h1 className="mt-3 text-display leading-[1.05]">Terms and Conditions</h1>
            <p className="prose-line mt-6 text-lede text-soft">
              The commitments, certification guarantees, and commission principles that safeguard
              every patron and heirloom entrusted to Vasundhara Diamond Roof.
            </p>
            <p className="mt-4 text-xs font-mono uppercase tracking-widest text-faint">
              Last Updated: March 2026 · Registered Office: Jubilee Hills, Hyderabad
            </p>
          </div>
        </div>
      </section>

      {/* ── Content Sections ── */}
      <section className="relative overflow-hidden bg-paper">
        <Crest
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-1/3 hidden h-[28rem] w-auto -translate-y-1/2 text-earth/[0.04] lg:block"
        />

        <div className="mx-auto max-w-[84rem] px-4 py-12 sm:px-8 sm:py-16 md:py-20 lg:py-24 lg:px-10">
          <div className="max-w-[50rem] divide-y divide-hairline">
            {SECTIONS.map((sec) => (
              <article key={sec.number} className="py-10 sm:py-12 first:pt-0 last:pb-0">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-xs uppercase tracking-widest text-earth">
                    Section {sec.number}
                  </span>
                </div>
                <h2 className="mt-2 text-title text-ink font-serif">
                  {sec.title}
                </h2>
                <div className="mt-5 text-sm sm:text-base leading-relaxed">
                  {sec.body}
                </div>
              </article>
            ))}
          </div>

          <FacetRule className="my-16 max-w-[34rem] text-earth/45" />

          {/* Contact or Private Viewing CTA */}
          <div className="max-w-[46rem] border border-hairline bg-leaf/40 p-8 sm:p-10">
            <h3 className="text-title text-earth">Questions Regarding Our Terms?</h3>
            <p className="mt-3 text-sm text-soft leading-relaxed">
              For any clarification regarding bespoke orders, gemstone documentation, or
              archival certificates, our personal salon directors are at your service.
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
              <Link href="/experience" className="rule-link script text-sm">
                Visit our Salons
              </Link>
              <Link href="/private-viewing" className="rule-link script text-sm">
                Book a Private Viewing
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
