import Link from "next/link";
import { Ghost, Grain, Ground, TONE } from "@/components/Folio";
import { getSchemes } from "@/lib/schemes";
import { getSiteSettings } from "@/lib/siteSettings";
import { whatsappHref } from "@/data/siteSettings";
import { SchemesCalculator } from "./SchemesCalculator";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Jewellery Schemes | Vasundhara Diamond Roof",
  description:
    "Smart, rewarding gold and diamond savings schemes by Vasundhara Diamond Roof. Invest monthly and enjoy guaranteed maturity bonuses and waived making charges.",
};

const HEADING = "font-display text-earth";
const EYEBROW = "stamp block text-faint";
const SECTION_TITLE = "text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.15]";
const BODY = "font-description text-soft text-[clamp(0.95rem,1.2vw,1.08rem)] leading-[1.65]";

const FAQS = [
  {
    q: "How does the Vasundhara Savings Scheme work?",
    a: "You select a scheme and contribute a fixed monthly installment for the specified duration (e.g., 11 months). Upon maturity, Vasundhara adds an exclusive bonus contribution, and you can redeem the total accumulated value towards your choice of precious gold, polki, or diamond jewellery.",
  },
  {
    q: "Can I redeem my accumulated savings for both gold and diamond jewellery?",
    a: "Yes. Depending on your chosen scheme, your savings can be redeemed against our entire spectrum of creations — including 22K bridal temple gold, uncut Polki jadau sets, certified diamond jewellery, and solitaire collections.",
  },
  {
    q: "What payment methods are supported for monthly installments?",
    a: "We support convenient digital payments including UPI, Net Banking, Debit/Credit cards, auto-debit ECS, as well as direct in-store payments at any of our boutiques in Hyderabad and Vijayawada.",
  },
  {
    q: "What benefits do I receive on making charges and wastage?",
    a: "Members of our Swarna Nidhi and Vajra Ratna schemes receive substantial waivers — up to 100% off making charges and wastage on select diamond and polki collections at maturity.",
  },
  {
    q: "Can I enroll remotely or do I need to visit in person?",
    a: "You can initiate enrollment digitally via WhatsApp or private consultation with our dedicated schemes advisors. We also warmly welcome you to visit any of our flagship boutiques.",
  },
];

export default async function SchemesPage() {
  const [schemes, settings] = await Promise.all([
    getSchemes(),
    getSiteSettings(),
  ]);

  const activeSchemes = schemes.filter((s) => s.is_active !== false);

  return (
    <main className="folio -mt-[var(--header-h)] bg-paper text-soft">
      {/* ══════════════════════════════════════════════════════════════════
          HERO SECTION
          ══════════════════════════════════════════════════════════════════ */}
      <section
        aria-labelledby="schemes-hero-heading"
        className="relative overflow-x-clip border-b border-gold/30 pb-16 pt-[calc(var(--header-h)+2.5rem)] sm:pb-20 sm:pt-[calc(var(--header-h)+3.5rem)] lg:pb-24"
      >
        <Ground tone={TONE.collections} />
        <Ghost
          name="flowers-left"
          opacity={0.25}
          className="-bottom-12 -left-12 hidden w-[24rem] lg:block"
        />
        <Ghost
          name="flowers-right"
          opacity={0.22}
          className="-right-12 top-20 hidden w-[22rem] lg:block"
        />

        <div className="mx-auto max-w-[84rem] px-4 sm:px-8 lg:px-10">
          <div className="mx-auto max-w-3xl text-center">
            <span className={EYEBROW}>Heirloom Savings & Gold Accumulation</span>
            <h1
              id="schemes-hero-heading"
              className={`${HEADING} mt-3.5 text-[clamp(2.3rem,4.8vw,4.2rem)] leading-[1.08]`}
            >
              Vasundhara
              <br />
              Jewellery Schemes
            </h1>
            <p className={`${BODY} mt-5 text-soft/90 sm:text-lg`}>
              Cultivate your family’s heirloom collection with our transparent,
              rewarding gold and diamond schemes. Invest systematically and enjoy
              generous Vasundhara bonuses, waived making charges, and absolute peace of mind.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <a
                href="#plans"
                className="script group inline-flex items-center gap-2.5 rounded-full border border-earth bg-earth px-6 py-3 text-xs text-paper transition-all duration-300 hover:border-gold hover:bg-gold hover:text-earth sm:text-sm"
              >
                <span>View All Schemes</span>
                <span className="transition-transform duration-300 group-hover:translate-y-0.5">↓</span>
              </a>
              <a
                href="#calculator"
                className="script inline-flex items-center gap-2 rounded-full border border-gold/60 bg-paper/60 px-6 py-3 text-xs text-earth backdrop-blur-xs transition-colors duration-300 hover:border-gold hover:bg-gold/15 sm:text-sm"
              >
                <span>Savings Calculator</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          ACTIVE SCHEMES CARDS
          ══════════════════════════════════════════════════════════════════ */}
      <section
        id="plans"
        aria-labelledby="plans-heading"
        className="relative overflow-x-clip py-16 sm:py-20 lg:py-24"
      >
        <Ground tone={TONE.experience} />

        <div className="mx-auto max-w-[84rem] px-4 sm:px-8 lg:px-10">
          <div className="text-center">
            <span className={EYEBROW}>Curated For Your Future</span>
            <h2 id="plans-heading" className={`${HEADING} ${SECTION_TITLE} mt-2.5`}>
              Choose Your Plan
            </h2>
            <p className={`${BODY} mx-auto mt-3 max-w-xl`}>
              Tailored tenures and guaranteed rewards designed for wedding preparations,
              milestones, and generational wealth.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {activeSchemes.map((scheme, idx) => {
              const features = Array.isArray(scheme.features)
                ? scheme.features
                : [];

              const waMessage = `Hello Vasundhara Diamond Roof, I would like to enquire about enrolling in the "${scheme.title}". Please share full details.`;
              const waLink = whatsappHref(settings, waMessage);

              const isFeatured = idx === 0 || scheme.badge?.toLowerCase().includes("popular") || scheme.badge?.toLowerCase().includes("beloved");

              return (
                <div
                  key={scheme.id}
                  className={`relative flex flex-col justify-between rounded-2xl border transition-all duration-300 ${
                    isFeatured
                      ? "border-gold/80 bg-paper/95 shadow-[0_16px_40px_rgba(26,20,16,0.12)] ring-1 ring-gold/40"
                      : "border-gold/35 bg-paper/70 shadow-md hover:border-gold/60"
                  } p-6 sm:p-8 backdrop-blur-xs`}
                >
                  {/* Top Badge */}
                  {scheme.badge && (
                    <div className="absolute -top-3.5 left-6 z-10">
                      <span className="rounded-full border border-gold/60 bg-earth px-3.5 py-1 text-[0.68rem] tracking-[0.16em] uppercase text-gold shadow-sm font-medium">
                        {scheme.badge}
                      </span>
                    </div>
                  )}

                  <div>
                    {/* Title & Tagline */}
                    <div className="pt-2">
                      <h3 className="font-display text-xl text-earth sm:text-2xl">
                        {scheme.title}
                      </h3>
                      {scheme.tagline && (
                        <p className="font-description mt-1 text-sm italic text-soft">
                          {scheme.tagline}
                        </p>
                      )}
                    </div>

                    {/* Tenure & Contribution */}
                    <div className="mt-6 rounded-xl border border-gold/25 bg-gold/5 p-4">
                      <div className="flex items-center justify-between text-xs text-soft">
                        <span>Tenure</span>
                        <span className="font-display text-sm font-medium text-earth">
                          {scheme.duration_months} Months
                        </span>
                      </div>
                      <div className="mt-2.5 flex items-center justify-between border-t border-gold/20 pt-2.5 text-xs text-soft">
                        <span>Starting From</span>
                        <span className="font-display text-base font-semibold text-earth">
                          {typeof scheme.monthly_amount === "string" && (scheme.monthly_amount.includes("₹") || scheme.monthly_amount.includes("/"))
                            ? scheme.monthly_amount
                            : `₹${Number(scheme.monthly_amount || 5000).toLocaleString("en-IN")}/mo`}
                        </span>
                      </div>
                    </div>

                    {/* Bonus Benefit Highlight Box */}
                    {scheme.bonus_benefit && (
                      <div className="mt-4 rounded-xl border border-gold/60 bg-earth/95 p-3.5 text-center text-paper shadow-inner">
                        <span className="stamp block text-[0.65rem] tracking-[0.2em] text-gold">
                          Maturity Advantage
                        </span>
                        <p className="font-display mt-0.5 text-sm text-paper font-medium">
                          {scheme.bonus_benefit}
                        </p>
                      </div>
                    )}

                    {/* Description */}
                    {scheme.description && (
                      <p className="font-description mt-5 text-sm leading-relaxed text-soft">
                        {scheme.description}
                      </p>
                    )}

                    {/* Features List */}
                    {features.length > 0 && (
                      <div className="mt-6 border-t border-gold/25 pt-5">
                        <span className="stamp block text-[0.68rem] text-gold">
                          Key Privileges
                        </span>
                        <ul className="mt-3 space-y-2.5">
                          {features.map((feat, fIdx) => (
                            <li
                              key={fIdx}
                              className="flex items-start gap-2.5 font-description text-xs leading-snug text-earth/90 sm:text-sm"
                            >
                              <span className="mt-0.5 text-gold shrink-0">✦</span>
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Bottom Action Area */}
                  <div className="mt-8 border-t border-gold/20 pt-6">
                    {scheme.terms_summary && (
                      <p className="font-description mb-3 text-center text-[0.72rem] text-soft/80">
                        {scheme.terms_summary}
                      </p>
                    )}

                    <a
                      href={waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex w-full items-center justify-center gap-2 rounded-xl border py-3 text-xs tracking-wider uppercase transition-all duration-300 font-medium ${
                        isFeatured
                          ? "border-gold bg-gold text-earth shadow-md hover:bg-earth hover:text-paper hover:border-earth"
                          : "border-earth bg-earth text-paper hover:border-gold hover:bg-gold hover:text-earth"
                      }`}
                    >
                      <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                        <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2z" />
                      </svg>
                      <span>{scheme.enquiry_button_label || "Enquire on WhatsApp"}</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SAVINGS CALCULATOR
          ══════════════════════════════════════════════════════════════════ */}
      <section
        id="calculator"
        aria-labelledby="calculator-heading"
        className="relative overflow-x-clip border-y border-gold/30 py-16 sm:py-20 lg:py-24"
      >
        <Ground tone={TONE.collections} />

        <div className="mx-auto max-w-[84rem] px-4 sm:px-8 lg:px-10">
          <div className="mx-auto max-w-4xl">
            <SchemesCalculator schemes={activeSchemes} settings={settings} />
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          HOW IT WORKS (THREE SIMPLE STEPS)
          ══════════════════════════════════════════════════════════════════ */}
      <section
        aria-labelledby="how-it-works-heading"
        className="relative overflow-x-clip py-16 sm:py-20 lg:py-24"
      >
        <Ground tone={TONE.heritage} />

        <div className="mx-auto max-w-[84rem] px-4 sm:px-8 lg:px-10">
          <div className="text-center">
            <span className={EYEBROW}>A Seamless Experience</span>
            <h2 id="how-it-works-heading" className={`${HEADING} ${SECTION_TITLE} mt-2.5`}>
              How The Scheme Works
            </h2>
            <p className={`${BODY} mx-auto mt-3 max-w-lg`}>
              Simple, transparent, and designed to protect your investment at every step.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-3">
            <div className="relative rounded-2xl border border-gold/35 bg-paper/60 p-6 text-center sm:p-8 backdrop-blur-xs">
              <span className="font-display text-4xl font-light text-gold/70 sm:text-5xl">
                01
              </span>
              <h3 className="font-display mt-3 text-lg text-earth">
                Choose & Enroll
              </h3>
              <p className="font-description mt-2 text-sm leading-relaxed text-soft">
                Select your preferred savings tenure and set your monthly installment online or in-store with our advisors.
              </p>
            </div>

            <div className="relative rounded-2xl border border-gold/35 bg-paper/60 p-6 text-center sm:p-8 backdrop-blur-xs">
              <span className="font-display text-4xl font-light text-gold/70 sm:text-5xl">
                02
              </span>
              <h3 className="font-display mt-3 text-lg text-earth">
                Convenient Monthly Savings
              </h3>
              <p className="font-description mt-2 text-sm leading-relaxed text-soft">
                Pay seamlessly every month via UPI, Net Banking, or auto-debit. Receive instant digital receipts and tracking.
              </p>
            </div>

            <div className="relative rounded-2xl border border-gold/35 bg-paper/60 p-6 text-center sm:p-8 backdrop-blur-xs">
              <span className="font-display text-4xl font-light text-gold/70 sm:text-5xl">
                03
              </span>
              <h3 className="font-display mt-3 text-lg text-earth">
                Redeem with Full Bonus
              </h3>
              <p className="font-description mt-2 text-sm leading-relaxed text-soft">
                At maturity, Vasundhara adds your guaranteed bonus. Select your dream jewellery piece with waived making charges.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          HERITAGE TRUST PILLARS
          ══════════════════════════════════════════════════════════════════ */}
      <section
        aria-label="The Vasundhara Assurance"
        className="relative border-t border-gold/30 bg-earth py-12 text-paper sm:py-16"
      >
        <div className="mx-auto max-w-[84rem] px-4 sm:px-8 lg:px-10">
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4 sm:gap-8">
            <div className="text-center">
              <span className="stamp block text-[0.68rem] tracking-[0.2em] text-gold">
                Purity
              </span>
              <h4 className="font-display mt-1 text-base text-paper sm:text-lg">
                100% BIS Hallmarked
              </h4>
              <p className="font-description mt-1 text-xs text-paper/70">
                Guaranteed 916 gold purity
              </p>
            </div>

            <div className="text-center">
              <span className="stamp block text-[0.68rem] tracking-[0.2em] text-gold">
                Diamonds
              </span>
              <h4 className="font-display mt-1 text-base text-paper sm:text-lg">
                Certified Brilliance
              </h4>
              <p className="font-description mt-1 text-xs text-paper/70">
                IGI & GIA certified diamonds
              </p>
            </div>

            <div className="text-center">
              <span className="stamp block text-[0.68rem] tracking-[0.2em] text-gold">
                Heritage
              </span>
              <h4 className="font-display mt-1 text-base text-paper sm:text-lg">
                Generations of Trust
              </h4>
              <p className="font-description mt-1 text-xs text-paper/70">
                Loved by bridal families
              </p>
            </div>

            <div className="text-center">
              <span className="stamp block text-[0.68rem] tracking-[0.2em] text-gold">
                Redemption
              </span>
              <h4 className="font-display mt-1 text-base text-paper sm:text-lg">
                Flexible Collection
              </h4>
              <p className="font-description mt-1 text-xs text-paper/70">
                Gold, polki, and diamonds
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          FREQUENTLY ASKED QUESTIONS
          ══════════════════════════════════════════════════════════════════ */}
      <section
        aria-labelledby="faq-heading"
        className="relative overflow-x-clip py-16 sm:py-20 lg:py-24"
      >
        <Ground tone={TONE.experience} />

        <div className="mx-auto max-w-[84rem] px-4 sm:px-8 lg:px-10">
          <div className="mx-auto max-w-3xl">
            <div className="text-center">
              <span className={EYEBROW}>Got Questions?</span>
              <h2 id="faq-heading" className={`${HEADING} ${SECTION_TITLE} mt-2.5`}>
                Frequently Asked Questions
              </h2>
            </div>

            <div className="mt-12 space-y-4">
              {FAQS.map((faq, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-gold/30 bg-paper/70 p-5 sm:p-6 backdrop-blur-xs"
                >
                  <h3 className="font-display text-base text-earth sm:text-lg">
                    {faq.q}
                  </h3>
                  <p className="font-description mt-2 text-sm leading-relaxed text-soft">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>

            {/* Assistance Box */}
            <div className="mt-12 rounded-2xl border border-gold/50 bg-paper/90 p-8 text-center shadow-lg">
              <h3 className="font-display text-xl text-earth">
                Need Personal Guidance?
              </h3>
              <p className="font-description mt-2 text-sm text-soft">
                Our bespoke schemes concierge is available on WhatsApp to answer any questions or help customize your investment plan.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-4">
                <a
                  href={whatsappHref(settings, "Hello Vasundhara, I would like personal assistance choosing a jewellery savings scheme.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="script inline-flex items-center gap-2 rounded-full border border-gold bg-gold px-6 py-2.5 text-xs text-earth shadow-md transition-all duration-300 hover:border-earth hover:bg-earth hover:text-paper sm:text-sm"
                >
                  <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                    <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2z" />
                  </svg>
                  <span>Chat With Schemes Concierge</span>
                </a>
                <Link
                  href="/contact"
                  className="script inline-flex items-center gap-2 rounded-full border border-earth/40 px-6 py-2.5 text-xs text-earth transition-colors duration-300 hover:border-earth hover:bg-earth/5 sm:text-sm"
                >
                  <span>Visit Boutique</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Grain />
    </main>
  );
}
