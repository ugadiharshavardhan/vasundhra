import Link from "next/link";
import { Crest } from "@/components/Logo";
import { FacetRule } from "@/components/Ornaments";
import { directionsUrl } from "@/data/branches";
import { getBranches } from "@/lib/branches";
import { getSiteSettings } from "@/lib/siteSettings";
import { telHref, whatsappHref, mailtoHref } from "@/data/siteSettings";
import { ContactPageForm } from "./ContactPageForm";

export const metadata = {
  title: "Contact Us",
  description:
    "Connect with the salon concierges and master gemmologists of Vasundhara Diamond Roof Pvt Ltd across Hyderabad, Vijayawada, and Visakhapatnam.",
};

export default async function ContactPage() {
  const [settings, branches] = await Promise.all([
    getSiteSettings(),
    getBranches(),
  ]);

  return (
    <main className="bg-paper min-h-screen">
      {/* ── Page Header ── */}
      <section className="border-b border-hairline bg-paper">
        <div className="mx-auto max-w-[84rem] px-4 pb-12 pt-12 sm:px-8 sm:pt-16 md:pt-20 lg:pt-24 lg:px-10">
          <div className="max-w-[48rem]">
            <p className="stamp text-faint">Direct Concierge</p>
            <h1 className="mt-3 text-display leading-[1.05]">Contact the House</h1>
            <p className="prose-line mt-6 text-lede text-soft">
              Connect with our private salons in Jubilee Hills, Vijayawada, or
              Visakhapatnam for bespoke commissions, archival inquiries, and personal consultations.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 border border-earth/25 bg-leaf/40 px-3.5 py-1.5 font-mono text-xs sm:text-sm text-ink/85">
                <span className="text-soft">Official Business Email:</span>
                <a
                  href={`mailto:${settings.email || "info@vasundharadiamondroof.com"}`}
                  className="font-medium text-earth hover:underline"
                >
                  {settings.email || "info@vasundharadiamondroof.com"}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Form & Salon Details ── */}
      <section className="relative overflow-hidden bg-paper py-12 sm:py-16 lg:py-24">
        <Crest
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-1/2 hidden h-[28rem] w-auto -translate-y-1/2 text-earth/[0.04] lg:block"
        />

        <div className="mx-auto max-w-[84rem] px-4 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Form Column */}
            <div className="lg:col-span-7">
              <div className="border border-hairline bg-leaf/50 p-6 sm:p-10 shadow-sm">
                <p className="script text-earth">Direct Message</p>
                <h2 className="mt-1 font-display text-title">
                  Send an Enquiry to Our Concierge
                </h2>
                <p className="line-clamp-2 mt-2 text-sm text-soft leading-relaxed">
                  Fill out your details below and our personal client representative will reach
                  out to you promptly.
                </p>

                <FacetRule className="my-6 text-earth/35" />

                <ContactPageForm />
              </div>
            </div>

            {/* Salons & Quick Contacts Column */}
            <div className="lg:col-span-5 space-y-8">
              <div>
                <p className="stamp text-faint">Our Salons</p>
                <h2 className="mt-2 text-title">Visit the Salons</h2>
                <p className="line-clamp-2 prose-line mt-3 text-sm text-soft">
                  Private viewing suites are open for walk-ins and scheduled appointments.
                </p>
              </div>

              <div className="space-y-6">
                {branches.map((branch) => {
                  const lines = Array.isArray(branch.lines)
                    ? branch.lines
                    : typeof branch.address === "string"
                    ? branch.address.split(", ")
                    : [];
                  return (
                    <div key={branch.id} className="border-b border-hairline pb-6">
                      <div className="flex items-baseline justify-between">
                        <h3 className="font-medium text-earth font-display text-lg">{branch.city}</h3>
                        <span className="text-xs font-mono uppercase text-earth tracking-wider">
                          {branch.kind}
                        </span>
                      </div>
                      <div className="mt-2 text-xs sm:text-sm text-soft space-y-0.5">
                        {lines.map((line, idx) => (
                          <p key={idx}>{line}</p>
                        ))}
                      </div>
                      {branch.phone && (
                        <p className="mt-2 text-xs sm:text-sm font-mono text-ink/85">
                          <span className="text-soft">Phone / Mobile: </span>
                          <span className="text-earth font-medium">{branch.phone}</span>
                        </p>
                      )}
                      {branch.email && (
                        <p className="mt-1 text-xs sm:text-sm font-mono text-ink/85">
                          <span className="text-soft">Email: </span>
                          <a href={`mailto:${branch.email}`} className="text-earth hover:underline">
                            {branch.email}
                          </a>
                        </p>
                      )}
                      <div className="mt-3">
                        <a
                          href={branch.map_link || directionsUrl(branch)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rule-link script text-xs"
                        >
                          Get Directions &rarr;
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Direct Concierge Touchpoints */}
              <div className="border border-hairline bg-paper/60 p-6">
                <p className="font-mono text-xs uppercase tracking-wider text-earth mb-3">
                  Direct Touchpoints
                </p>
                <div className="space-y-3.5 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-soft shrink-0">Concierge Phone:</span>
                    <a
                      href={telHref(settings.phone) || "tel:+917675898989"}
                      className="text-ink hover:text-earth font-mono text-xs sm:text-sm text-right"
                    >
                      {settings.phone || "+91 76758 98989 / 70933 31313"}
                    </a>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-soft">WhatsApp Salon:</span>
                    <a
                      href={whatsappHref(settings) || "https://wa.me/917675898989?text=Hello%20Vasundhara%20Diamond%20Roof"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-earth hover:underline text-xs sm:text-sm"
                    >
                      Chat Instantly &rarr;
                    </a>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 pt-1 border-t border-hairline/70">
                    <span className="text-soft shrink-0">Official Business Email:</span>
                    <a
                      href={mailtoHref(settings.email) || "mailto:info@vasundharadiamondroof.com"}
                      className="text-earth hover:text-bark text-xs sm:text-sm font-mono font-medium underline underline-offset-2"
                    >
                      {settings.email || "info@vasundharadiamondroof.com"}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
