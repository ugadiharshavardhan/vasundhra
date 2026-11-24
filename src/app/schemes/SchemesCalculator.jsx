"use client";
import { useState } from "react";

export function SchemesCalculator({ schemes = [] }) {
  const plan = schemes.find((scheme) => scheme.slug === "vajram");
  const [monthly, setMonthly] = useState(20000);
  if (!plan) return null;
  const rupees = (value) => `₹${value.toLocaleString("en-IN")}`;
  return (
    <section aria-labelledby="vajram-illustration" className="rounded-[1.75rem] border border-gold/45 bg-paper/40 p-6 sm:p-8">
      <p className="stamp text-bark">VAJRAM · Plan illustration</p>
      <h2 id="vajram-illustration" className="mt-3 text-2xl">A little each month. Something precious ahead.</h2>
      <div className="mt-6 grid items-start gap-8 md:grid-cols-2">
        <div>
          <label htmlFor="plan-monthly" className="block text-sm">Your monthly payment <strong className="ml-2 text-earth">{rupees(monthly)}</strong></label>
          <input id="plan-monthly" type="range" min="5000" max="100000" step="1000" value={monthly} onChange={(event) => setMonthly(Number(event.target.value))} className="mt-5 w-full accent-[#795434]" />
          <div className="mt-2 flex justify-between text-xs text-ink/75"><span>₹5,000</span><span>₹1,00,000</span></div>
          <p className="mt-5 text-xs leading-relaxed text-ink/75">Illustrates ten equal monthly payments and the full one-month loyalty reward at 300 days. Purchase between days 301 and 365, subject to plan terms. Jewellery is priced at prevailing market rates.</p>
        </div>
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between gap-5"><dt>Your ten payments</dt><dd>{rupees(monthly * 10)}</dd></div>
          <div className="flex justify-between gap-5"><dt>Loyalty reward at maturity</dt><dd>{rupees(monthly)}</dd></div>
          <div className="flex justify-between gap-5 border-t border-gold/45 pt-4 text-lg"><dt>Illustrative purchase value</dt><dd>{rupees(monthly * 11)}</dd></div>
        </dl>
      </div>
    </section>
  );
}
