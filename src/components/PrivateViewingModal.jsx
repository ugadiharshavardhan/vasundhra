"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { BRANCHES } from "@/data/branches";
import { Crest } from "./Logo";
import { Lozenge, FacetRule } from "./Ornaments";
import { useSiteSettings } from "./SiteSettingsProvider";
import { whatsappHref } from "@/data/siteSettings";

const PrivateViewingContext = createContext({
  isOpen: false,
  selectedBranch: "",
  openPrivateViewing: (branchId) => { },
  closePrivateViewing: () => { },
});

export function usePrivateViewing() {
  return useContext(PrivateViewingContext);
}

export function PrivateViewingProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState("");

  const openPrivateViewing = (branchId = "") => {
    setSelectedBranch(branchId);
    setIsOpen(true);
  };

  const closePrivateViewing = () => {
    setIsOpen(false);
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === "Escape") closePrivateViewing();
    };
    window.addEventListener("keydown", handleKey);
    // Prevent background scrolling when modal is open
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  return (
    <PrivateViewingContext.Provider
      value={{
        isOpen,
        selectedBranch,
        openPrivateViewing,
        closePrivateViewing,
      }}
    >
      {children}
      <PrivateViewingModal />
    </PrivateViewingContext.Provider>
  );
}

const INTEREST_OPTIONS = [
  "High Jewellery & Solitaires",
  "Bridal & Heirloom Sets",
  "Bespoke Commission & Custom Cut",
  "Polki & Heritage Kundan",
  "Restoration & Valuation",
];

const TIME_SLOTS = [
  "11:00 AM to 01:00 PM (Morning)",
  "02:00 PM to 04:30 PM (Afternoon)",
  "05:00 PM to 07:30 PM (Evening Salon)",
];

export function PrivateViewingModal() {
  const { isOpen, selectedBranch, closePrivateViewing } = usePrivateViewing();
  const settings = useSiteSettings();

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    branch: "",
    date: "",
    timeSlot: TIME_SLOTS[0],
    interests: [],
    notes: "",
  });

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [referenceId, setReferenceId] = useState("");

  const [prevBranch, setPrevBranch] = useState(selectedBranch);
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);

  if (selectedBranch !== prevBranch || isOpen !== prevIsOpen) {
    setPrevBranch(selectedBranch);
    setPrevIsOpen(isOpen);
    setFormData((prev) => ({
      ...prev,
      branch: selectedBranch || "hyderabad",
    }));
    if (isOpen && !prevIsOpen) {
      setIsSubmitted(false);
      setErrors({});
    }
  }

  if (!isOpen) return null;

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Please provide your full name";
    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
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
    }, 600);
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
    `Hello Vasundhara Diamond Roof, I would like to request a Private Viewing for ${formData.name || "a consultation"
    } at ${selectedBranchData?.city || "Hyderabad"} Salon.`
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-headline"
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      {/* Dimmed backdrop */}
      <div
        className="fixed inset-0 bg-ink/75 backdrop-blur-sm transition-opacity duration-300"
        onClick={closePrivateViewing}
        aria-hidden="true"
      />

      {/* Modal Dialog Card */}
      {/* The scrim already separates the dialog from the page; a shadow on top of
          it is depth the design does not use anywhere else. */}
      <div className="relative z-10 my-auto w-full max-w-2xl overflow-hidden border border-hairline bg-leaf p-6 transition-all duration-300 animate-fadeIn sm:p-10">
        {/* Subtle decorative gold line on top */}
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brass via-earth to-brass" />

        {/* Close button */}
        <button
          type="button"
          onClick={closePrivateViewing}
          aria-label="Close private viewing form"
          className="absolute right-4 top-4 sm:right-6 sm:top-6 flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-soft transition-colors hover:border-ink hover:text-ink"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {!isSubmitted ? (
          <div>
            {/* Header */}
            <div className="text-center">
              <Crest className="mx-auto h-10 w-auto text-earth" title="Vasundhara" />
              <p className="script mt-3 text-earth">Private Appointment</p>
              <h2
                id="modal-headline"
                className="mt-1 font-display text-title text-earth tracking-tight"
              >
                Request a Private Viewing
              </h2>
              <p className="line-clamp-2 mt-2 text-sm leading-relaxed text-soft max-w-md mx-auto">
                Step inside our private salon for a personalized consultation with
                our master gemmologists and design curators.
              </p>
            </div>

            <FacetRule className="my-6 text-earth/35" />

            <form onSubmit={handleSubmit} className="space-y-5 text-left">
              {/* Name & Phone */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="pv-name" className="script block text-soft mb-1.5">
                    Your Name <span className="text-earth">*</span>
                  </label>
                  <input
                    id="pv-name"
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Lady / Gentleman's name"
                    className={`w-full rounded-none border ${errors.name ? "border-red-500 bg-red-50/20" : "border-hairline bg-paper/60"
                      } px-3.5 py-2.5 text-ink focus:border-earth focus:bg-paper focus:outline-none transition-colors text-sm`}
                  />
                  {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="pv-phone" className="script block text-soft mb-1.5">
                    Phone / WhatsApp <span className="text-earth">*</span>
                  </label>
                  <input
                    id="pv-phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className={`w-full rounded-none border ${errors.phone ? "border-red-500 bg-red-50/20" : "border-hairline bg-paper/60"
                      } px-3.5 py-2.5 text-ink focus:border-earth focus:bg-paper focus:outline-none transition-colors text-sm`}
                  />
                  {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
                </div>
              </div>

              {/* Email & Salon Location */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="pv-email" className="script block text-soft mb-1.5">
                    Email Address (Optional)
                  </label>
                  <input
                    id="pv-email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="name@example.com"
                    className={`w-full rounded-none border ${errors.email ? "border-red-500 bg-red-50/20" : "border-hairline bg-paper/60"
                      } px-3.5 py-2.5 text-ink focus:border-earth focus:bg-paper focus:outline-none transition-colors text-sm`}
                  />
                  {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="pv-branch" className="script block text-soft mb-1.5">
                    Preferred Salon Location
                  </label>
                  <select
                    id="pv-branch"
                    value={formData.branch}
                    onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                    className="w-full rounded-none border border-hairline bg-paper/60 px-3 py-2.5 text-ink focus:border-earth focus:bg-paper focus:outline-none transition-colors text-sm"
                  >
                    {BRANCHES.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.city}, {b.kind}
                      </option>
                    ))}
                    <option value="virtual">Virtual Bespoke Video Consultation</option>
                  </select>
                </div>
              </div>

              {/* Preferred Date & Time Slot */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="pv-date" className="script block text-soft mb-1.5">
                    Preferred Date
                  </label>
                  <input
                    id="pv-date"
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full rounded-none border border-hairline bg-paper/60 px-3.5 py-2.5 text-ink focus:border-earth focus:bg-paper focus:outline-none transition-colors text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="pv-time" className="script block text-soft mb-1.5">
                    Preferred Time Slot
                  </label>
                  <select
                    id="pv-time"
                    value={formData.timeSlot}
                    onChange={(e) => setFormData({ ...formData, timeSlot: e.target.value })}
                    className="w-full rounded-none border border-hairline bg-paper/60 px-3 py-2.5 text-ink focus:border-earth focus:bg-paper focus:outline-none transition-colors text-sm"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Areas of Interest */}
              <div>
                <label className="script block text-soft mb-2">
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
                        className={`text-xs px-3 py-1.5 rounded-full border transition-all ${active
                            ? "border-earth bg-earth text-leaf"
                            : "border-hairline bg-paper/40 text-soft hover:border-earth/60 hover:bg-paper"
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
                <label htmlFor="pv-notes" className="script block text-soft mb-1.5">
                  Bespoke Requests / Occasion Details
                </label>
                <textarea
                  id="pv-notes"
                  rows={2}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Tell us about the occasion, design preferences, or budget..."
                  className="w-full rounded-none border border-hairline bg-paper/60 px-3.5 py-2 text-ink focus:border-earth focus:bg-paper focus:outline-none transition-colors text-sm resize-none"
                />
              </div>

              {/* Submit & Quick WhatsApp Actions */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 bg-ink px-4 py-2 sm:px-6 sm:py-3 text-leaf tracking-wide transition-all hover:bg-bark disabled:opacity-50 text-xs sm:text-sm shadow-sm"
                >
                  {submitting ? (
                    <>
                      <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-leaf border-t-transparent" />
                      Sending your request
                    </>
                  ) : (
                    <>
                      <span>Confirm the appointment</span>
                    </>
                  )}
                </button>

                <a
                  href={whatsappHref(settings, whatsappMessage) || `https://wa.me/917675898989?text=${encodeURIComponent(whatsappMessage)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-earth/50 bg-paper/70 px-3.5 py-2 sm:px-4 sm:py-3 text-soft text-xs sm:text-sm hover:border-earth hover:text-earth transition-colors"
                >
                  <svg className="h-4 w-4 text-emerald-700" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.297.144.35.491 1.199.534 1.286.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.087-.178.181-.077.355.101.173.449.741.964 1.2 0.662.591 1.221.774 1.394.86.173.086.275.072.376-.044.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087.159.058 1.011.477 1.184.564.173.087.289.13.332.202.043.072.043.419-.101.824z" />
                  </svg>
                  <span>Quick WhatsApp</span>
                </a>
              </div>
            </form>
          </div>
        ) : (
          /* Confirmation Success Screen */
          <div className="py-6 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-earth/15 text-earth mb-4">
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M5 13l4 4L19 7" />
              </svg>
            </div>

            <p className="script text-earth">Appointment Confirmed</p>
            <h2 className="mt-1 font-display text-section text-earth">
              We Look Forward to Welcoming You
            </h2>

            <div className="mx-auto mt-6 max-w-md rounded-none border border-hairline bg-paper/60 p-5 text-left text-sm">
              <div className="flex justify-between border-b border-hairline pb-2.5">
                <span className="text-ink/65">Reference</span>
                <span className="figures text-earth">{referenceId}</span>
              </div>
              <div className="flex justify-between border-b border-hairline py-2.5">
                <span className="text-ink/65">Guest</span>
                <span className="text-ink">{formData.name}</span>
              </div>
              <div className="flex justify-between border-b border-hairline py-2.5">
                <span className="text-ink/65">Salon Location</span>
                <span className="text-ink">
                  {selectedBranchData?.city || "Hyderabad"} Salon
                </span>
              </div>
              {formData.date && (
                <div className="flex justify-between border-b border-hairline py-2.5">
                  <span className="text-ink/65">Date & Slot</span>
                  <span className="text-ink">
                    {formData.date} ({formData.timeSlot.split(" ")[0]})
                  </span>
                </div>
              )}
              <p className="mt-3 text-xs leading-relaxed text-soft">
                Our Private Salon Concierge will connect with you via phone or
                WhatsApp to confirm your custom piece requests before your visit.
              </p>
            </div>

            <div className="mt-8 flex justify-center gap-4">
              <button
                type="button"
                onClick={closePrivateViewing}
                className="bg-ink px-8 py-2.5 text-leaf text-sm tracking-wide hover:bg-bark transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
