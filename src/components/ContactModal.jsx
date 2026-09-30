"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { BRANCHES } from "@/data/branches";
import { Crest } from "./Logo";
import { FacetRule } from "./Ornaments";
import { useSiteSettings } from "./SiteSettingsProvider";
import { whatsappHref } from "@/data/siteSettings";

const ContactModalContext = createContext({
  isOpen: false,
  openContactModal: () => {},
  closeContactModal: () => {},
});

export function useContactModal() {
  return useContext(ContactModalContext);
}

export function ContactModalProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);

  const openContactModal = () => setIsOpen(true);
  const closeContactModal = () => setIsOpen(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === "Escape") closeContactModal();
    };
    window.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  return (
    <ContactModalContext.Provider
      value={{
        isOpen,
        openContactModal,
        closeContactModal,
      }}
    >
      {children}
      <ContactModal />
    </ContactModalContext.Provider>
  );
}

const INQUIRY_TYPES = [
  "Diamonds & Solitaires",
  "Natural Diamonds & Polki",
  "Bespoke Commission",
  "High Jewellery & Heirlooms",
  "Bridal & Heirloom Consultation",
  "Archival Piece Inquiry",
  "Valuation & Resetting",
  "General Concierge Inquiry",
];

export function ContactModal() {
  const { isOpen, closeContactModal } = useContactModal();
  const settings = useSiteSettings();

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    salon: "hyderabad",
    inquiryType: INQUIRY_TYPES[0],
    message: "",
  });

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [referenceId, setReferenceId] = useState("");

  if (!isOpen) return null;

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = "Please provide your name";
    if (!formData.phone.trim()) {
      errs.phone = "Phone or WhatsApp number is required";
    } else if (!/^[0-9+\s()-]{8,20}$/.test(formData.phone.trim())) {
      errs.phone = "Please enter a valid phone number";
    }
    if (formData.email.trim() && !/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
      errs.email = "Please enter a valid email address";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const selectedSalon = BRANCHES.find((b) => b.id === formData.salon)?.city || formData.salon || "Hyderabad";

      await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemCode: `SALON-${(formData.salon || "general").toUpperCase()}`,
          itemTitle: `Salon Consultation: ${selectedSalon}`,
          enquiryType: formData.inquiryType || "General Consultation",
          contactVia: formData.contactPreference || (formData.email ? "email" : "whatsapp"),
          name: formData.name,
          phone: formData.phone,
          email: formData.email || undefined,
          message: formData.message || "No specific message provided.",
        }),
      });
    } catch (err) {
      console.error("Failed to post contact enquiry:", err);
    } finally {
      setSubmitting(false);
      const generatedRef = "VDR-CNT-" + Math.floor(100000 + Math.random() * 900000);
      setReferenceId(generatedRef);
      setIsSubmitted(true);
    }
  };

  const selectedBranchData = BRANCHES.find((b) => b.id === formData.salon) || BRANCHES[0];

  const whatsappMessage = encodeURIComponent(
    `Hello Vasundhara Diamond Roof, I would like to contact your salon concierge regarding: ${formData.inquiryType}. Name: ${formData.name || "Guest"}.`
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-headline"
      className="fixed inset-0 z-[110] flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      {/* Dimmed backdrop */}
      <div
        className="fixed inset-0 bg-ink/75 backdrop-blur-sm transition-opacity duration-300"
        onClick={closeContactModal}
        aria-hidden="true"
      />

      {/* Modal Dialog Box */}
      <div className="relative z-10 my-auto w-full max-w-2xl overflow-hidden border border-hairline bg-leaf p-6 transition-all duration-300 animate-fadeIn sm:p-10 shadow-2xl">
        {/* Decorative gold rule on top */}
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brass via-earth to-brass" />

        {/* Close button */}
        <button
          type="button"
          onClick={closeContactModal}
          aria-label="Close contact form"
          className="absolute right-4 top-4 sm:right-6 sm:top-6 flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-soft transition-colors hover:border-ink hover:text-ink"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {!isSubmitted ? (
          <div>
            <div className="text-center">
              <Crest className="mx-auto h-10 w-auto text-earth" title="Vasundhara" />
              <p className="script mt-3 text-earth">Direct Concierge</p>
              <h2
                id="contact-modal-headline"
                className="mt-1 font-display text-title text-earth tracking-tight"
              >
                Contact the House
              </h2>
              <p className="line-clamp-2 mt-2 text-sm leading-relaxed text-soft max-w-md mx-auto">
                Leave your details below and our personal client concierge will
                reach out shortly, or reach our salons directly via WhatsApp.
              </p>
            </div>

            <FacetRule className="my-6 text-earth/35" />

            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5 text-left">
              {/* Name & Phone */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="cnt-name" className="script block text-soft mb-1.5 text-xs sm:text-sm">
                    Your Name <span className="text-earth">*</span>
                  </label>
                  <input
                    id="cnt-name"
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Full name"
                    className={`w-full rounded-none border ${
                      errors.name ? "border-red-500 bg-red-50/20" : "border-hairline bg-paper/60"
                    } px-3.5 py-2.5 text-ink focus:border-earth focus:bg-paper focus:outline-none transition-colors text-sm`}
                  />
                  {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="cnt-phone" className="script block text-soft mb-1.5 text-xs sm:text-sm">
                    Phone / WhatsApp <span className="text-earth">*</span>
                  </label>
                  <input
                    id="cnt-phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className={`w-full rounded-none border ${
                      errors.phone ? "border-red-500 bg-red-50/20" : "border-hairline bg-paper/60"
                    } px-3.5 py-2.5 text-ink focus:border-earth focus:bg-paper focus:outline-none transition-colors text-sm`}
                  />
                  {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
                </div>
              </div>

              {/* Email & Salon Selection */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="cnt-email" className="script block text-soft mb-1.5 text-xs sm:text-sm">
                    Email Address (Optional)
                  </label>
                  <input
                    id="cnt-email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="name@example.com"
                    className={`w-full rounded-none border ${
                      errors.email ? "border-red-500 bg-red-50/20" : "border-hairline bg-paper/60"
                    } px-3.5 py-2.5 text-ink focus:border-earth focus:bg-paper focus:outline-none transition-colors text-sm`}
                  />
                  {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="cnt-salon" className="script block text-soft mb-1.5 text-xs sm:text-sm">
                    Preferred Salon
                  </label>
                  <select
                    id="cnt-salon"
                    value={formData.salon}
                    onChange={(e) => setFormData({ ...formData, salon: e.target.value })}
                    className="w-full rounded-none border border-hairline bg-paper/60 px-3 py-2.5 text-ink focus:border-earth focus:bg-paper focus:outline-none transition-colors text-sm"
                  >
                    {BRANCHES.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.city}, {b.kind}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Nature of Enquiry */}
              <div>
                <label htmlFor="cnt-inquiry" className="script block text-soft mb-1.5 text-xs sm:text-sm">
                  Nature of Enquiry
                </label>
                <select
                  id="cnt-inquiry"
                  value={formData.inquiryType}
                  onChange={(e) => setFormData({ ...formData, inquiryType: e.target.value })}
                  className="w-full rounded-none border border-hairline bg-paper/60 px-3 py-2.5 text-ink focus:border-earth focus:bg-paper focus:outline-none transition-colors text-sm"
                >
                  {INQUIRY_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              {/* Message */}
              <div>
                <label htmlFor="cnt-message" className="script block text-soft mb-1.5 text-xs sm:text-sm">
                  How May We Assist You?
                </label>
                <textarea
                  id="cnt-message"
                  rows={3}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Share details of your inquiry, bespoke requirement, or appointment request..."
                  className="w-full rounded-none border border-hairline bg-paper/60 px-3.5 py-2 text-ink focus:border-earth focus:bg-paper focus:outline-none transition-colors text-sm resize-none"
                />
              </div>

              {/* Actions */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 bg-ink px-4 py-2 sm:px-6 sm:py-3 text-leaf tracking-wide transition-all hover:bg-bark disabled:opacity-50 text-xs sm:text-sm shadow-sm"
                >
                  {submitting ? (
                    <>
                      <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-leaf border-t-transparent" />
                      Sending message...
                    </>
                  ) : (
                    <span>Submit Enquiry</span>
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
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </form>
          </div>
        ) : (
          /* Confirmation State */
          <div className="py-6 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-earth/15 text-earth mb-4">
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M5 13l4 4L19 7" />
              </svg>
            </div>

            <p className="script text-earth">Message Received</p>
            <h2 className="mt-1 font-display text-section text-earth">
              Thank You for Contacting Us
            </h2>

            <div className="mx-auto mt-6 max-w-md border border-hairline bg-paper/60 p-5 text-left text-sm">
              <div className="flex justify-between border-b border-hairline pb-2.5">
                <span className="text-ink/65">Enquiry Ref</span>
                <span className="figures text-earth">{referenceId}</span>
              </div>
              <div className="flex justify-between border-b border-hairline py-2.5">
                <span className="text-ink/65">Name</span>
                <span className="text-ink">{formData.name}</span>
              </div>
              <div className="flex justify-between border-b border-hairline py-2.5">
                <span className="text-ink/65">Salon</span>
                <span className="text-ink">{selectedBranchData?.city} Salon</span>
              </div>
              <div className="flex justify-between border-b border-hairline py-2.5">
                <span className="text-ink/65">Inquiry Type</span>
                <span className="text-ink">{formData.inquiryType}</span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-soft">
                Our salon concierge at {selectedBranchData?.city} will review your message and
                contact you shortly via phone or WhatsApp.
              </p>
            </div>

            <div className="mt-8 flex justify-center gap-4">
              <button
                type="button"
                onClick={closeContactModal}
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
