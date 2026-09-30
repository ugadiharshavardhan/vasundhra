import Link from "next/link";
import { Crest } from "@/components/Logo";
import { FacetRule } from "@/components/Ornaments";

export const metadata = {
  title: "Privacy Policy",
  description:
    "Our absolute commitment to patron discretion, bespoke commission confidentiality, and data protection at Vasundhara Diamond Roof.",
};

const SECTIONS = [
  {
    number: "01",
    title: "Our Commitment to Discretion",
    body: (
      <>
        <p className="prose-line text-soft">
          At Vasundhara Diamond Roof, discretion is as vital to our legacy as the cut of our
          diamonds. For decades, royal families, high-net-worth connoisseurs, and discerning
          patrons have entrusted us with their most cherished family milestones, heirloom
          commissions, and private estates.
        </p>
        <p className="prose-line mt-4 text-soft">
          We regard your privacy not merely as a regulatory requirement, but as an essential
          courtesy of haute joaillerie. We collect only the information necessary to provide
          personalized salon experiences and execute bespoke archival commissions.
        </p>
      </>
    ),
  },
  {
    number: "02",
    title: "Information Entrusted to the House",
    body: (
      <>
        <p className="prose-line text-soft">
          When you interact with our salons, website, or private concierge, we may collect:
        </p>
        <ul className="mt-4 list-disc pl-5 space-y-2 text-soft text-sm">
          <li>
            <strong className="text-ink">Identity & Contact Details:</strong> Name, honorific,
            telephone number, WhatsApp contact, and email address.
          </li>
          <li>
            <strong className="text-ink">Bespoke Specifications:</strong> Sizing measurements,
            design sketches, stone preferences, and archival commission histories.
          </li>
          <li>
            <strong className="text-ink">Appointment Logs:</strong> Preferred salon locations
            (Hyderabad, Vijayawada, or Visakhapatnam), consultation times, and viewing preferences.
          </li>
          <li>
            <strong className="text-ink">Statutory Compliance Data:</strong> Government ID details
            (such as PAN card) strictly required under Indian fiscal regulations for high-value
            jewellery transactions.
          </li>
        </ul>
      </>
    ),
  },
  {
    number: "03",
    title: "How Your Information is Used",
    body: (
      <>
        <p className="prose-line text-soft">
          Your information is utilized solely to:
        </p>
        <ul className="mt-4 list-disc pl-5 space-y-2 text-soft text-sm">
          <li>Schedule and coordinate private viewing salon sessions.</li>
          <li>Translate bespoke design requests into workshop production orders.</li>
          <li>Issue certificates of authenticity, hallmarking dossiers, and official invoices.</li>
          <li>
            Facilitate lifetime complimentary inspection, stone tightening, and heirloom resetting.
          </li>
          <li>
            Send private previews of seasonal sketchbook releases, only when explicitly requested.
          </li>
        </ul>
      </>
    ),
  },
  {
    number: "04",
    title: "Absolute Non-Disclosure to Third Parties",
    body: (
      <>
        <p className="prose-line text-soft">
          Vasundhara Diamond Roof does not sell, lease, monetize, or trade client information
          with third-party marketing networks, advertisers, or commercial entities under any
          circumstances.
        </p>
        <p className="prose-line mt-4 text-soft">
          Data is accessible only to authorized salon directors, certified gemmologists, and
          senior workshop supervisors directly assigned to your piece. Third-party disclosures
          are strictly limited to statutory regulatory bodies when required by Indian law.
        </p>
      </>
    ),
  },
  {
    number: "05",
    title: "WhatsApp & Digital Concierge Communications",
    body: (
      <>
        <p className="prose-line text-soft">
          For clients communicating via our official WhatsApp channels (+91 76758 98989),
          conversations benefit from end-to-end encryption. Visuals of custom sketches,
          uncut stones, and milestone previews sent via WhatsApp are treated with strict
          confidentiality and are archived securely in our private patron records.
        </p>
      </>
    ),
  },
  {
    number: "06",
    title: "Data Security & Physical Atelier Safeguards",
    body: (
      <>
        <p className="prose-line text-soft">
          We deploy multi-layered physical and digital security protocols to protect client
          records. Digital databases utilize industry-grade encryption, and physical commission
          drawings are safeguarded within high-security atelier vaults alongside the gemstones
          themselves.
        </p>
      </>
    ),
  },
  {
    number: "07",
    title: "Your Rights & Inquiries",
    body: (
      <>
        <p className="prose-line text-soft">
          As a valued patron, you retain the right to review the contact records we maintain,
          request updates to your bespoke preferences, or request the deletion of non-statutory
          records at any time.
        </p>
        <p className="prose-line mt-4 text-soft">
          To exercise your rights or address any privacy questions, please contact our
          House Concierge directly at{" "}
          <span className="font-mono text-earth">info@vasundharadiamondroof.com</span> or
          visit any of our flagship salons.
        </p>
      </>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <main className="bg-paper min-h-screen">
      {/* ── Page Header ── */}
      <section className="border-b border-hairline bg-paper">
        <div className="mx-auto max-w-[84rem] px-4 pb-12 pt-12 sm:px-8 sm:pt-16 md:pt-20 lg:pt-24 lg:px-10">
          <div className="max-w-[48rem]">
            <p className="stamp text-faint">Confidentiality & Discretion</p>
            <h1 className="mt-3 text-display leading-[1.05]">Privacy Policy</h1>
            <p className="prose-line mt-6 text-lede text-soft">
              Our lifelong pledge to protect patron privacy, bespoke commission records, and
              personal consultations across all Vasundhara salons and digital ateliers.
            </p>
            <p className="mt-4 text-xs font-mono uppercase tracking-widest text-faint">
              Effective Date: March 2026 · Vasundhara Diamond Roof Pvt Ltd.
            </p>
          </div>
        </div>
      </section>

      {/* ── Policy Sections ── */}
      <section className="relative overflow-hidden bg-paper">
        <Crest
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-1/3 hidden h-[28rem] w-auto -translate-y-1/2 text-earth/[0.04] lg:block"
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
                <h2 className="mt-2 text-title text-earth font-display">
                  {sec.title}
                </h2>
                <div className="mt-5 text-sm sm:text-base leading-relaxed">
                  {sec.body}
                </div>
              </article>
            ))}
          </div>

          <FacetRule className="my-16 max-w-[34rem] text-earth/45" />

          {/* Quick Access Salon Help */}
          <div className="max-w-[46rem] border border-hairline bg-leaf/40 p-8 sm:p-10">
            <h3 className="text-title text-earth">Speak with Our Salon Concierge</h3>
            <p className="mt-3 text-sm text-soft leading-relaxed">
              If you have any questions about how your commission records or private salon
              viewings are safeguarded, please reach out to our team.
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
              <Link href="/experience" className="rule-link script text-sm">
                Salon Locations
              </Link>
              <Link href="/private-viewing" className="rule-link script text-sm">
                Request Private Viewing
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
