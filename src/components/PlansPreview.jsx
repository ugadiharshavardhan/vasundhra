import Link from "next/link";
import { Ground, TONE } from "./Folio";

export function PlansPreview({ schemes = [] }) {
  const active = schemes.filter((scheme) => scheme.is_active !== false).slice(0, 2);
  if (!active.length) return null;

  return (
    <section id="jewellery-savings" aria-labelledby="home-plans-heading" className="relative scroll-mt-[var(--header-h)]">
      <Ground tone={TONE.heritage} />
      <div className="relative mx-auto max-w-[64rem] px-5 py-14 sm:px-10 sm:py-18 lg:px-14">
        <header className="mx-auto max-w-[38rem] text-center">
          <h2 id="home-plans-heading" className="text-balance text-[clamp(2.45rem,4.4vw,4.15rem)] leading-[1.08] tracking-[-0.03em] text-earth">
            Jewellery savings plans
          </h2>
          <p className="mx-auto mt-4 max-w-[48ch] text-pretty text-lg leading-relaxed text-ink/85 sm:text-xl">
            {active.length > 1 ? "Pay monthly or make a single advance. " : ""}
            Use your plan balance towards eligible jewellery when your plan matures.
          </p>
        </header>

        <ul className={`mx-auto mt-7 grid divide-y divide-gold/45 overflow-hidden rounded-2xl border border-gold/50 bg-paper/60 sm:mt-9 sm:divide-x sm:divide-y-0 ${active.length > 1 ? "sm:grid-cols-2" : "max-w-md"}`}>
          {active.map((scheme) => (
            <li key={scheme.id || scheme.slug} className="px-6 py-6 text-center sm:px-8 sm:py-7">
              <h3 className="text-[clamp(1.65rem,3vw,2.3rem)] leading-tight text-earth">{scheme.title}</h3>
              {scheme.badge && <p className="mt-1.5 font-futura text-base text-bark">{scheme.badge}</p>}
              {scheme.monthly_amount && <p className="mt-3 text-lg leading-snug text-ink">{scheme.monthly_amount}</p>}
            </li>
          ))}
        </ul>

        <div className="mt-6 text-center sm:mt-7">
          <Link href="/schemes" className="inline-flex min-h-12 items-center gap-4 rounded-full bg-bark px-6 py-3 font-futura text-base text-leaf hover:bg-earth motion-safe:transition-colors sm:px-7">
            See how the plans work <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
