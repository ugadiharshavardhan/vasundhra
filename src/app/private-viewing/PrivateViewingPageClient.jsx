"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { BRANCHES } from "@/data/branches";
import { Crest, Lockup } from "@/components/Logo";
import { FacetRule, Lozenge } from "@/components/Ornaments";

const INTEREST_OPTIONS = [
  "High Jewellery & Solitaires",
  "Bridal & Heirloom Sets",
  "Bespoke Commission & Custom Cut",
  "Polki & Heritage Kundan",
  "Restoration & Valuation",
];

const TIME_SLOTS = [
  "11:00 AM – 01:00 PM (Morning)",
  "02:00 PM – 04:30 PM (Afternoon)",
  "05:00 PM – 07:30 PM (Evening Salon)",
];

const SALON_FEATURES = [
  {
    title: "One-on-One Gemmologist Guidance",
    desc: "Private consultation dedicated entirely to your taste, inspecting cut, clarity and craftsmanship under daylight-accurate light.",
  },
  {
    title: "Utmost Privacy & Security",
    desc: "Relax in an exclusive private suite with personal concierge service for you and your family.",
  },
  {
    title: "Bespoke Design & Heirloom Customization",
    desc: "Collaborate directly with our master designers to sketch and customize unique heirloom pieces.",
  },
];

function PrivateViewingContent() {
  const searchParams = useSearchParams();
  const branchParam = searchParams.get("branch");

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    branch: "hyderabad",
    date: "",
    timeSlot: TIME_SLOTS[0],
    interests: [],
    notes: "",
  });

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [referenceId, setReferenceId] = useState("");

  useEffect(() => {
    if (branchParam && BRANCHES.some((b) => b.id === branchParam)) {
      setFormData((prev) => ({ ...prev, branch: branchParam }));
    }
  }, [branchParam]);

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Please provide your full name";
    if (!formData.phone.trim()) {
      newErrors.phone = "Phone or WhatsApp number is required";
    } else if (!/^[0-9+\s-]{8,15}$/.test(formData.phone.trim())) {
      newErrors.phone = "Please enter a valid phone number";
    }
    if (formData.email.trim() && !/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
      newErrors.email = "Please enter a valid email address";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      const generatedRef = "VDR-" + Math.floor(100000 + Math.random() * 900000);
      setReferenceId(generatedRef);
      setIsSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 700);
  };

  const toggleInterest = (item) => {
    setFormData((prev) => {
      const exists = prev.interests.includes(item);
      return {
        ...prev,
        interests: exists
          ? prev.interests.filter((i) => i !== item)
          : [...prev.interests, item],
      };
    });
  };

  const selectedBranchData =
    BRANCHES.find((b) => b.id === formData.branch) || BRANCHES[0];

  const whatsappMessage = encodeURIComponent(
    `Hello Vasundhara Diamond Roof, I would like to request a Private Viewing for ${
      formData.name || "a private consultation"
    } at ${selectedBranchData?.city || "Hyderabad"} Salon.`
  );

  return (
    <main className="min-h-screen bg-paper pb-28 pt-8 sm:pt-14">
      {/* Header Introduction */}
      <section className="mx-auto max-w-[78rem] px-6 sm:px-10">
        <div className="max-w-3xl">
          <p className="script text-earth tracking-widest text-xs mb-3">
            Exclusive Salon Experience
          </p>
          <h1 className="font-display text-section leading-[1.08] text-ink">
            Book a Private Viewing
          </h1>
          <p className="mt-6 text-sm sm:text-base leading-relaxed text-ink/75 max-w-2xl">
            Step inside our private viewing suites in Hyderabad, Vijayawada, or
            Visakhapatnam. Enjoy dedicated one-on-one time with our master
            gemmologists to inspect rare solitaires, heirloom polki pieces, and bespoke commissions.
          </p>
          <FacetRule className="mt-10 max-w-[20rem] text-earth/40" />
        </div>
      </section>

      {/* Main Content: Form & Salon Highlights */}
      <section className="mx-auto max-w-[78rem] px-6 sm:px-10 mt-12 sm:mt-16">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          
          {/* Left Column: Booking Form or Confirmation Card */}
          <div className="lg:col-span-7">
            <div className="rounded-sm border border-earth/30 bg-leaf p-6 sm:p-10 shadow-lg">
              {!isSubmitted ? (
                <div>
                  <div className="border-b border-ink/10 pb-6 mb-8">
                    <p className="script text-earth text-xs">Consultation Request</p>
                    <h2 className="font-display text-title text-ink mt-1">
                      Reserve Your Private Appointment
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-ink/70">
                      Kindly provide your contact details and preferences below. Our salon concierge will connect with you promptly.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Salon Location Cards Picker */}
                    <div>
                      <label className="script block text-ink/80 text-xs mb-3">
                        1. Select Salon Location <span className="text-earth">*</span>
                      </label>
                      <div className="grid gap-3 sm:grid-cols-3">
                        {BRANCHES.map((b) => {
                          const active = formData.branch === b.id;
                          return (
                            <button
                              key={b.id}
                              type="button"
                              onClick={() => setFormData({ ...formData, branch: b.id })}
                              className={`p-3.5 text-left border rounded-none transition-all ${
                                active
                                  ? "border-earth bg-paper shadow-sm ring-1 ring-earth"
                                  : "border-ink/15 bg-leaf hover:border-earth/50"
                              }`}
                            >
                              <p className="font-display text-sm font-semibold text-ink">{b.city}</p>
                              <p className="script text-[0.65rem] text-earth mt-1">{b.kind}</p>
                              <p className="text-[0.7rem] text-ink/65 mt-2 line-clamp-2">{b.lines[0]}</p>
                            </button>
                          );
                        })}
                      </div>
                      <div className="mt-2">
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, branch: "virtual" })}
                          className={`w-full p-2.5 text-left border rounded-none text-xs transition-all flex items-center justify-between ${
                            formData.branch === "virtual"
                              ? "border-earth bg-paper ring-1 ring-earth font-medium text-ink"
                              : "border-ink/15 bg-leaf text-ink/75 hover:border-earth/50"
                          }`}
                        >
                          <span>📹 Virtual Video Consultation (Worldwide)</span>
                          <span className="script text-[0.65rem] text-earth">Online</span>
                        </button>
                      </div>
                    </div>

                    {/* Name & Phone */}
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="pvg-name" className="script block text-ink/80 text-xs mb-1.5">
                          Full Name <span className="text-earth">*</span>
                        </label>
                        <input
                          id="pvg-name"
                          type="text"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="Your full name"
                          className={`w-full border ${
                            errors.name ? "border-red-500 bg-red-50/20" : "border-ink/20 bg-paper/70"
                          } px-3.5 py-2.5 text-ink text-sm focus:border-earth focus:bg-paper focus:outline-none transition-colors`}
                        />
                        {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
                      </div>

                      <div>
                        <label htmlFor="pvg-phone" className="script block text-ink/80 text-xs mb-1.5">
                          Phone / WhatsApp <span className="text-earth">*</span>
                        </label>
                        <input
                          id="pvg-phone"
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="+91 98765 43210"
                          className={`w-full border ${
                            errors.phone ? "border-red-500 bg-red-50/20" : "border-ink/20 bg-paper/70"
                          } px-3.5 py-2.5 text-ink text-sm focus:border-earth focus:bg-paper focus:outline-none transition-colors`}
                        />
                        {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
                      </div>
                    </div>

                    {/* Email */}
                    <div>
                      <label htmlFor="pvg-email" className="script block text-ink/80 text-xs mb-1.5">
                        Email Address (Optional)
                      </label>
                      <input
                        id="pvg-email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="name@example.com"
                        className={`w-full border ${
                          errors.email ? "border-red-500 bg-red-50/20" : "border-ink/20 bg-paper/70"
                        } px-3.5 py-2.5 text-ink text-sm focus:border-earth focus:bg-paper focus:outline-none transition-colors`}
                      />
                      {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                    </div>

                    {/* Preferred Date & Time Slot */}
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="pvg-date" className="script block text-ink/80 text-xs mb-1.5">
                          Preferred Date
                        </label>
                        <input
                          id="pvg-date"
                          type="date"
                          min={new Date().toISOString().split("T")[0]}
                          value={formData.date}
                          onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                          className="w-full border border-ink/20 bg-paper/70 px-3.5 py-2.5 text-ink text-sm focus:border-earth focus:bg-paper focus:outline-none transition-colors"
                        />
                      </div>

                      <div>
                        <label htmlFor="pvg-time" className="script block text-ink/80 text-xs mb-1.5">
                          Preferred Time Slot
                        </label>
                        <select
                          id="pvg-time"
                          value={formData.timeSlot}
                          onChange={(e) => setFormData({ ...formData, timeSlot: e.target.value })}
                          className="w-full border border-ink/20 bg-paper/70 px-3 py-2.5 text-ink text-sm focus:border-earth focus:bg-paper focus:outline-none transition-colors"
                        >
                          {TIME_SLOTS.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Pieces of Interest */}
                    <div>
                      <label className="script block text-ink/80 text-xs mb-2">
                        Pieces of Interest
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {INTEREST_OPTIONS.map((item) => {
                          const active = formData.interests.includes(item);
                          return (
                            <button
                              key={item}
                              type="button"
                              onClick={() => toggleInterest(item)}
                              className={`text-xs px-3 py-1.5 border transition-all ${
                                active
                                  ? "border-earth bg-earth text-leaf font-medium"
                                  : "border-ink/20 bg-paper/40 text-ink/80 hover:border-earth/60 hover:bg-paper"
                              }`}
                            >
                              {active ? "✓ " : "+ "}
                              {item}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Notes */}
                    <div>
                      <label htmlFor="pvg-notes" className="script block text-ink/80 text-xs mb-1.5">
                        Specific Requests / Occasion Details
                      </label>
                      <textarea
                        id="pvg-notes"
                        rows={3}
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        placeholder="Tell us if you are looking for a bridal set, solitaire ring, custom heirloom rework, or specific gemstone..."
                        className="w-full border border-ink/20 bg-paper/70 px-3.5 py-2.5 text-ink text-sm focus:border-earth focus:bg-paper focus:outline-none transition-colors resize-none"
                      />
                    </div>

                    {/* Submit Button & Direct WhatsApp */}
                    <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 bg-ink px-6 py-3.5 text-leaf font-medium text-xs tracking-widest transition-all hover:bg-bark disabled:opacity-50 shadow-sm"
                      >
                        {submitting ? (
                          <>
                            <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-leaf border-t-transparent" />
                            Confirming Appointment...
                          </>
                        ) : (
                          <>
                            <span>Request Private Appointment</span>
                            <span aria-hidden="true">→</span>
                          </>
                        )}
                      </button>

                      <a
                        href={`https://wa.me/919849000000?text=${whatsappMessage}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-earth/50 bg-paper/80 px-4 py-3.5 text-ink/80 text-xs tracking-wider hover:border-earth hover:text-earth transition-colors"
                      >
                        <svg className="h-4 w-4 text-emerald-700" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.297.144.35.491 1.199.534 1.286.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.087-.178.181-.077.355.101.173.449.741.964 1.2 0.662.591 1.221.774 1.394.86.173.086.275.072.376-.044.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087.159.058 1.011.477 1.184.564.173.087.289.13.332.202.043.072.043.419-.101.824z" />
                        </svg>
                        <span>WhatsApp Concierge</span>
                      </a>
                    </div>
                  </form>
                </div>
              ) : (
                /* Success Confirmation State */
                <div className="py-8 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-earth/15 text-earth mb-4">
                    <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>

                  <p className="script text-earth text-xs tracking-widest">Appointment Confirmed</p>
                  <h2 className="mt-2 font-display text-section text-ink">
                    We Look Forward to Welcoming You
                  </h2>

                  <div className="mx-auto mt-8 max-w-md border border-earth/25 bg-paper/70 p-6 text-left text-sm">
                    <div className="flex justify-between border-b border-ink/10 pb-3">
                      <span className="text-ink/65">Reference Number</span>
                      <span className="font-mono font-semibold text-earth">{referenceId}</span>
                    </div>
                    <div className="flex justify-between border-b border-ink/10 py-3">
                      <span className="text-ink/65">Guest</span>
                      <span className="font-medium text-ink">{formData.name}</span>
                    </div>
                    <div className="flex justify-between border-b border-ink/10 py-3">
                      <span className="text-ink/65">Salon Location</span>
                      <span className="font-medium text-ink">
                        {formData.branch === "virtual"
                          ? "Virtual Consultation"
                          : `${selectedBranchData?.city} Salon`}
                      </span>
                    </div>
                    {formData.date && (
                      <div className="flex justify-between border-b border-ink/10 py-3">
                        <span className="text-ink/65">Preferred Date</span>
                        <span className="font-medium text-ink">
                          {formData.date} ({formData.timeSlot.split(" ")[0]})
                        </span>
                      </div>
                    )}
                    <p className="mt-4 text-xs leading-relaxed text-ink/70">
                      Our Private Salon Concierge will contact you via phone or
                      WhatsApp within 24 hours to finalize piece requests.
                    </p>
                  </div>

                  <div className="mt-8 flex justify-center gap-4">
                    <Link
                      href="/"
                      className="bg-ink px-8 py-3 text-leaf text-xs font-medium tracking-widest hover:bg-bark transition-colors"
                    >
                      Return to Home
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Experience Highlights & Salon Cards */}
          <div className="lg:col-span-5 space-y-8">
            <div className="rounded-sm border border-earth/20 bg-leaf p-6 sm:p-8">
              <h3 className="font-display text-title text-ink">
                The Salon Experience
              </h3>
              <p className="mt-3 text-xs leading-relaxed text-ink/75">
                Every piece is held with reverence. Here is what to expect during your private consultation.
              </p>

              <div className="mt-6 space-y-6">
                {SALON_FEATURES.map((feat) => (
                  <div key={feat.title} className="flex gap-3.5">
                    <Lozenge className="h-2.5 w-2.5 text-earth mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-display text-sm font-semibold text-bark">{feat.title}</h4>
                      <p className="mt-1 text-xs leading-relaxed text-ink/70">{feat.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Our 3 Salon Addresses */}
            <div className="rounded-sm border border-earth/20 bg-leaf p-6 sm:p-8">
              <h3 className="font-display text-title text-ink mb-4">Our Salons</h3>
              <div className="space-y-4 text-xs text-ink/75">
                {BRANCHES.map((b) => (
                  <div key={b.id} className="border-b border-ink/10 pb-3 last:border-b-0 last:pb-0">
                    <p className="font-display font-semibold text-ink">{b.city} — {b.kind}</p>
                    <p className="mt-1 leading-relaxed text-ink/65">{b.lines.join(", ")}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </section>
    </main>
  );
}

export function PrivateViewingPageClient() {
  return (
    <Suspense fallback={<div className="py-24 text-center text-ink/60">Loading private viewing...</div>}>
      <PrivateViewingContent />
    </Suspense>
  );
}
