"use client";

import { useState } from "react";
import { BRANCHES } from "@/data/branches";
import { useSiteSettings } from "@/components/SiteSettingsProvider";
import { whatsappHref } from "@/data/siteSettings";

const INQUIRY_TYPES = [
  "Diamonds & Solitaires",
  "Natural Diamonds & Polki",
  "Bespoke Commission",
  "High Jewellery & Heirlooms",
  "Bridal & Wedding Jewellery",
  "Archival Piece Inquiry",
  "Valuation & Resetting",
  "General Concierge Inquiry",
];

export function ContactPageForm() {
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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      const ref = "VDR-CNT-" + Math.floor(100000 + Math.random() * 900000);
      setReferenceId(ref);
      setIsSubmitted(true);
    }, 500);
  };

  const selectedBranchData = BRANCHES.find((b) => b.id === formData.salon) || BRANCHES[0];

  const whatsappMessage = encodeURIComponent(
    `Hello Vasundhara Diamond Roof, I would like to inquire regarding: ${formData.inquiryType}. Name: ${formData.name || "Guest"}.`
  );

  if (isSubmitted) {
    return (
      <div className="py-8 text-center animate-fadeIn">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-earth/15 text-earth mb-4">
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <p className="script text-earth">Message Dispatched</p>
        <h3 className="mt-1 font-display text-title text-earth">Thank You for Contacting Us</h3>
        <p className="mt-2 text-sm text-soft">
          Your enquiry ref is <span className="font-mono text-ink font-semibold">{referenceId}</span>.
          Our salon concierge at {selectedBranchData?.city} Salon will connect with you shortly.
        </p>
        <button
          type="button"
          onClick={() => {
            setIsSubmitted(false);
            setFormData({
              name: "",
              phone: "",
              email: "",
              salon: "hyderabad",
              inquiryType: INQUIRY_TYPES[0],
              message: "",
            });
          }}
          className="mt-6 inline-block bg-ink px-6 py-2.5 text-xs text-leaf hover:bg-bark transition-colors"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5 text-left">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="cpf-name" className="script block text-soft mb-1.5 text-xs sm:text-sm">
            Your Name <span className="text-earth">*</span>
          </label>
          <input
            id="cpf-name"
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Full name"
            className={`w-full rounded-none border ${errors.name ? "border-red-500 bg-red-50/20" : "border-hairline bg-paper/60"
              } px-3.5 py-2.5 text-ink focus:border-earth focus:bg-paper focus:outline-none transition-colors text-sm`}
          />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
        </div>

        <div>
          <label htmlFor="cpf-phone" className="script block text-soft mb-1.5 text-xs sm:text-sm">
            Phone / WhatsApp <span className="text-earth">*</span>
          </label>
          <input
            id="cpf-phone"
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

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="cpf-email" className="script block text-soft mb-1.5 text-xs sm:text-sm">
            Email Address (Optional)
          </label>
          <input
            id="cpf-email"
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
          <label htmlFor="cpf-salon" className="script block text-soft mb-1.5 text-xs sm:text-sm">
            Preferred Salon
          </label>
          <select
            id="cpf-salon"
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

      <div>
        <label htmlFor="cpf-inquiry" className="script block text-soft mb-1.5 text-xs sm:text-sm">
          Nature of Enquiry / Jewellery
        </label>
        <select
          id="cpf-inquiry"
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

      <div>
        <label htmlFor="cpf-message" className="script block text-soft mb-1.5 text-xs sm:text-sm">
          How May We Assist You?
        </label>
        <textarea
          id="cpf-message"
          rows={3}
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          placeholder="Share details of your inquiry or consultation request..."
          className="w-full rounded-none border border-hairline bg-paper/60 px-3.5 py-2 text-ink focus:border-earth focus:bg-paper focus:outline-none transition-colors text-sm resize-none"
        />
      </div>

      <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 bg-ink px-6 py-3 text-leaf tracking-wide transition-all hover:bg-bark disabled:opacity-50 text-sm shadow-sm"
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
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-earth/50 bg-paper/70 px-4 py-3 text-soft text-sm hover:border-earth hover:text-earth transition-colors"
        >
          <svg className="h-4 w-4 text-emerald-700" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.297.144.35.491 1.199.534 1.286.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.087-.178.181-.077.355.101.173.449.741.964 1.2 0.662.591 1.221.774 1.394.86.173.086.275.072.376-.044.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087.159.058 1.011.477 1.184.564.173.087.289.13.332.202.043.072.043.419-.101.824z" />
          </svg>
          <span>Chat on WhatsApp</span>
        </a>
      </div>
    </form>
  );
}
