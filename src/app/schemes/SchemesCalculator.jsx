"use client";

import { useState, useMemo } from "react";
import { whatsappHref } from "@/data/siteSettings";

function extractNumericAmount(val, fallback = 5000) {
  if (typeof val === "number" && Number.isFinite(val) && val > 0) {
    return val;
  }
  if (typeof val === "string") {
    const cleaned = val.replace(/,/g, "");
    const match = cleaned.match(/\d+/);
    if (match) {
      const parsed = parseInt(match[0], 10);
      if (Number.isFinite(parsed) && parsed > 0) {
        return parsed;
      }
    }
  }
  return fallback;
}

export function SchemesCalculator({ schemes = [], settings = null }) {
  const activeSchemes = useMemo(() => {
    return schemes.filter((s) => s.is_active !== false);
  }, [schemes]);

  const [selectedSchemeId, setSelectedSchemeId] = useState(
    activeSchemes[0]?.id || "swarna-nidhi"
  );

  const selectedScheme = useMemo(() => {
    return (
      activeSchemes.find((s) => s.id === selectedSchemeId) ||
      activeSchemes[0] ||
      null
    );
  }, [activeSchemes, selectedSchemeId]);

  const minAmount = useMemo(() => {
    return Math.max(2000, extractNumericAmount(selectedScheme?.monthly_amount, 5000));
  }, [selectedScheme]);

  const [monthlyAmount, setMonthlyAmount] = useState(() => {
    const initialScheme = activeSchemes[0];
    return Math.max(2000, extractNumericAmount(initialScheme?.monthly_amount, 5000));
  });

  const safeMonthlyAmount = useMemo(() => {
    const amount = Number.isFinite(monthlyAmount) ? monthlyAmount : minAmount;
    return Math.max(minAmount, amount);
  }, [monthlyAmount, minAmount]);

  const duration = selectedScheme?.duration_months || 11;
  const totalCustomerContribution = safeMonthlyAmount * duration;

  // Bonus calculation heuristic based on scheme type
  const bonusAmount = useMemo(() => {
    const slug = selectedScheme?.slug || "";
    if (slug.includes("swarna") || slug.includes("11-month")) {
      // 1 full month bonus contribution
      return safeMonthlyAmount;
    } else if (slug.includes("diamond") || slug.includes("vajra")) {
      // 1.5x month contribution equivalent bonus for diamonds
      return Math.round(safeMonthlyAmount * 1.5);
    } else {
      // ~75% of one month bonus
      return Math.round(safeMonthlyAmount * 0.75);
    }
  }, [selectedScheme, safeMonthlyAmount]);

  const totalMaturityValue = totalCustomerContribution + bonusAmount;

  const waMessage = useMemo(() => {
    return `Hello Vasundhara Diamond Roof, I am interested in enrolling in the "${selectedScheme?.title || "Savings Scheme"}". My planned monthly investment is ₹${safeMonthlyAmount.toLocaleString("en-IN")} for ${duration} months. Please guide me on the enrollment process.`;
  }, [selectedScheme, safeMonthlyAmount, duration]);

  const waLink = whatsappHref(settings, waMessage);

  return (
    <div className="rounded-2xl border border-gold/40 bg-paper/80 p-6 shadow-xl backdrop-blur-md sm:p-8 lg:p-10">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <span className="stamp block text-[0.72rem] tracking-[0.2em] text-gold">
            Interactive Estimator
          </span>
          <h3 className="font-display mt-1 text-2xl text-earth sm:text-3xl">
            Gold & Diamond Savings Calculator
          </h3>
          <p className="font-description mt-1.5 text-sm text-soft sm:text-base">
            Select your preferred scheme and adjust your monthly investment to view your maturity bonus.
          </p>
        </div>

        {/* Scheme Selector Pills */}
        <div className="flex flex-wrap gap-2">
          {activeSchemes.map((scheme) => (
            <button
              key={scheme.id}
              type="button"
              onClick={() => {
                setSelectedSchemeId(scheme.id);
                const targetMin = Math.max(2000, extractNumericAmount(scheme.monthly_amount, 5000));
                setMonthlyAmount((prev) => {
                  const current = Number.isFinite(prev) ? prev : targetMin;
                  return current < targetMin ? targetMin : current;
                });
              }}
              className={`rounded-full px-4 py-2 text-xs transition-all duration-300 sm:text-sm ${
                selectedScheme?.id === scheme.id
                  ? "border border-gold bg-earth text-paper shadow-md"
                  : "border border-gold/30 bg-paper/60 text-earth hover:border-gold hover:bg-gold/10"
              }`}
            >
              {scheme.title.split(" - ")[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left: Interactive Controls */}
        <div className="space-y-6 lg:col-span-7">
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="monthly-slider" className="stamp text-xs text-earth">
                Monthly Installment
              </label>
              <div className="flex items-center rounded-lg border border-gold/50 bg-paper px-3 py-1 text-earth shadow-inner">
                <span className="font-display text-sm text-gold mr-1">₹</span>
                <span className="font-display text-lg font-medium text-earth">
                  {safeMonthlyAmount.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            <input
              id="monthly-slider"
              type="range"
              min={minAmount}
              max={100000}
              step={1000}
              value={safeMonthlyAmount}
              onChange={(e) => {
                const val = Number(e.target.value);
                setMonthlyAmount(Number.isFinite(val) ? val : minAmount);
              }}
              className="mt-4 h-2 w-full cursor-pointer appearance-none rounded-lg bg-gold/25 accent-earth"
            />

            <div className="mt-2 flex justify-between text-xs text-soft font-description">
              <span>₹{minAmount.toLocaleString("en-IN")}/mo</span>
              <span>₹50,000/mo</span>
              <span>₹1,00,000/mo</span>
            </div>
          </div>

          {/* Scheme Snapshot */}
          <div className="rounded-xl border border-gold/30 bg-gold/5 p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="stamp text-[0.7rem] text-gold">Selected Plan Highlights</span>
              <span className="rounded-full bg-gold/20 px-2.5 py-0.5 text-[0.7rem] font-medium text-earth">
                {duration} Months Tenure
              </span>
            </div>
            <h4 className="font-display mt-2 text-lg text-earth">{selectedScheme?.title}</h4>
            <p className="font-description mt-1 text-sm text-soft">
              {selectedScheme?.tagline || selectedScheme?.description}
            </p>

            <div className="mt-3 flex items-center gap-2 text-xs text-earth">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-gold" />
              <span><strong>Maturity Benefit:</strong> {selectedScheme?.bonus_benefit}</span>
            </div>
          </div>
        </div>

        {/* Right: Maturity Breakdown Card */}
        <div className="rounded-xl border border-gold/50 bg-gradient-to-br from-earth via-[#241a15] to-earth p-6 text-paper shadow-2xl lg:col-span-5">
          <span className="stamp text-[0.68rem] tracking-[0.22em] text-gold">
            Estimated Maturity Value
          </span>

          <div className="mt-4 border-b border-gold/20 pb-4">
            <span className="font-description text-xs text-paper/70">Total Redemption Value</span>
            <div className="font-display mt-1 text-3xl text-gold sm:text-4xl">
              ₹{totalMaturityValue.toLocaleString("en-IN")}*
            </div>
          </div>

          <div className="mt-4 space-y-3 font-description text-sm">
            <div className="flex justify-between text-paper/85">
              <span>Your Contribution ({duration} mo):</span>
              <span className="font-display text-paper">₹{totalCustomerContribution.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between text-gold">
              <span>Vasundhara Contribution Bonus:</span>
              <span className="font-display">+ ₹{bonusAmount.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between text-paper/75 text-xs">
              <span>Making Charges / Wastage:</span>
              <span className="font-medium text-paper">Special Waiver Applied</span>
            </div>
          </div>

          <div className="mt-6">
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-gold bg-gold px-5 py-3 text-sm font-medium text-earth shadow-lg transition-transform duration-300 hover:scale-[1.02] active:scale-[0.98]"
            >
              <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2z" />
              </svg>
              <span>Enroll in This Scheme</span>
            </a>

            <p className="mt-2 text-center text-[0.65rem] text-paper/60 font-description">
              *T&C apply. Redemption available across gold, polki, and diamond jewellery.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
