import { Grain, Ground, TONE } from "@/components/Folio";
import { getSchemes } from "@/lib/schemes";
import { SchemesCalculator } from "./SchemesCalculator";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Jewellery Purchase Plans | Vasundhara",
  description: "Explore Vasundhara’s VAJRAM monthly purchase plan and V-ONE single advance plan, with benefits and redemption details.",
};
const CONTACT = "919676135304";
const FAQs = [
  ["Can I hold both plans?", "Yes. Each plan is an independent subscription and must be redeemed separately. Plans cannot be merged at purchase."],
  ["When can I redeem my plan?", "Gold or diamond jewellery must be purchased between days 301 and 365 of enrolment. The full plan balance must be used in one purchase. You may pay any additional amount separately; an unused balance cannot be carried forward or refunded."],
  ["Which gold rate applies?", "VAJRAM uses the prevailing gold rate on the date of purchase. V-ONE locks the 22K gold rate on the date of enrolment."],
  ["Which purchases are eligible?", "The plans apply to gold and diamond jewellery. Gold coins, silver articles, silver bars and bullion are excluded."],
  ["Can I redeem at another Vasundhara showroom?", "Yes. Carry the original passbook and valid photo identification. Redemption is in the original subscriber’s name."],
  ["How do I make payments?", "The brochure lists cash, card, cheque, demand draft, online payments and ACH at selected stores. Keep your passbook updated with every receipt. Contact the plans team for assistance."],
];
export default async function SchemesPage() {
  const schemes = (await getSchemes()).filter((scheme) => scheme.is_active !== false);
  return (
    <main className="folio bg-paper text-earth">
      <section className="relative" aria-labelledby="plans-heading">
        <Ground tone={TONE.heritage} />
        <div className="relative mx-auto max-w-[76rem] px-5 py-12 sm:px-10 sm:py-16 lg:px-14">
          <header className="mx-auto max-w-[42rem] text-center">
            <p className="stamp text-bark">VDR Jewellery Purchase Plans</p>
            <h1 id="plans-heading" className="mt-4 text-[clamp(2rem,4.5vw,3.5rem)] leading-[1.12]">Trust in elegance.<br />Wear your dreams.</h1>
            <p className="mx-auto mt-5 max-w-[48ch] text-base leading-relaxed text-ink/80">Two considered ways to plan for a piece you will treasure. Explore the benefits, then speak with our team to begin.</p>
            <a href="/brochures/vdr-purchase-plans.pdf" target="_blank" rel="noopener noreferrer" className="salon-text-link mt-5 text-bark">View the purchase-plan brochure <span aria-hidden="true">↗</span></a>
          </header>
          <div className="mt-12 grid gap-7 md:grid-cols-2">
            {schemes.map((scheme) => (
              <article key={scheme.id} className="flex flex-col rounded-[1.75rem] border border-gold/45 bg-paper/45 px-6 py-8 sm:px-8">
                <p className="stamp text-bark">{scheme.badge}</p>
                <h2 className="mt-4 text-3xl">{scheme.title}</h2>
                <p className="mt-2 text-base italic text-ink/75">{scheme.tagline}</p>
                <p className="mt-5 text-sm leading-relaxed text-ink/85">{scheme.description}</p>
                <div className="mt-6 grid grid-cols-2 gap-4 border-y border-gold/35 py-5">
                  <div><p className="stamp text-bark">Contribution</p><p className="mt-2 text-base leading-snug">{scheme.monthly_amount}</p></div>
                  <div><p className="stamp text-bark">Maturity benefit</p><p className="mt-2 text-base leading-snug">{scheme.bonus_benefit}</p></div>
                </div>
                <details className="mt-5">
                  <summary className="cursor-pointer text-sm font-medium underline decoration-gold/60 underline-offset-4">Benefits & redemption details</summary>
                  <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink/85">{(Array.isArray(scheme.features) ? scheme.features : []).map((feature) => <li key={feature} className="border-l border-gold/60 pl-3">{feature}</li>)}</ul>
                  <p className="mt-5 text-xs leading-relaxed text-ink/75">{scheme.terms_summary}</p>
                </details>
                <div className="mt-auto pt-8">
                  <a href={`https://wa.me/${CONTACT}?text=${encodeURIComponent(`Hello Vasundhara, I would like to enquire about the ${scheme.title}. Please share the details and terms.`)}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center rounded-full border border-earth bg-earth px-5 py-3 text-sm text-paper transition-colors hover:bg-bark">{scheme.enquiry_button_label || "Enquire about this plan"} <span className="ml-3" aria-hidden="true">↗</span></a>
                  <a href={`tel:+${CONTACT}`} className="mt-4 block text-sm text-bark underline underline-offset-4">Call +91 96761 35304</a>
                </div>
              </article>
            ))}
          </div>
          <div id="calculator" className="mt-12 scroll-mt-[var(--header-h)]"><SchemesCalculator schemes={schemes} /></div>
          <section aria-labelledby="plan-questions" className="mt-14 border-t border-gold/45 pt-8">
            <h2 id="plan-questions" className="text-2xl">A few details before you begin</h2>
            <div className="mt-5">{FAQs.map(([question, answer]) => <details key={question} className="border-b border-gold/30 py-4"><summary className="cursor-pointer text-base">{question}</summary><p className="mt-3 max-w-[70ch] text-sm leading-relaxed text-ink/80">{answer}</p></details>)}</div>
            <p className="mt-6 text-xs leading-relaxed text-ink/75">Plan eligibility, benefits and redemption are subject to the full subscription terms. Please review the brochure and confirm the applicable terms with the plans team before enrolment.</p>
          </section>
          <section className="mt-10 border-y border-gold/45 py-7" aria-labelledby="plans-contact">
            <h2 id="plans-contact" className="text-2xl">Your plans team</h2>
            <div className="mt-4 flex flex-wrap gap-x-8 gap-y-3 text-sm">
              <a href="tel:+919676135304" className="underline underline-offset-4">Hyderabad · +91 96761 35304</a>
              <a href="tel:+919866249227" className="underline underline-offset-4">Vijayawada · +91 98662 49227</a>
              <a href="tel:+919848697555" className="underline underline-offset-4">Visakhapatnam · +91 98486 97555</a>
              <a href="mailto:plans@vasundharadiamondroof.com" className="break-all underline underline-offset-4">plans@vasundharadiamondroof.com</a>
            </div>
          </section>
        </div>
      </section>
      <Grain />
    </main>
  );
}
