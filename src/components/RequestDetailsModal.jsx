"use client";

import { useEffect, useRef, useState } from "react";

/* The Request Details form.
   ══════════════════════════════════════════════════════════════════════

   One piece, one enquiry. It opens over the detail panel and names the piece
   in its heading, because an enquiry that does not say what it is about is
   the thing the salon has to ring back to establish.

   "How should we contact you?" is a radio rather than a preference buried in
   the message, and it decides which field below it is required: asking for a
   call and leaving the phone blank is the mistake this form invites, so it is
   refused here rather than discovered by the salon. The server checks the
   same rule again — a browser is not where validation lives. */

const CONTACT_METHODS = [
  { id: "call", label: "Call" },
  { id: "whatsapp", label: "Whatsapp" },
  { id: "email", label: "Email" },
];

const ENQUIRY_TYPES = [
  "Price and availability",
  "Book a private viewing",
  "Customise this piece",
  "Certification and valuation",
  "Something else",
];

/* The house has no filled controls anywhere else, so the one on this form is
   deliberately the only object on the page that is a block of colour: it is
   the end of a task rather than a link, and the form needs somewhere for the
   eye to finish. */
const FIELD =
  "w-full border border-earth/45 bg-transparent px-4 py-3 text-ink " +
  "placeholder:text-faint transition-colors focus:border-earth focus:outline-none";

export function RequestDetailsModal({ plate, onClose }) {
  const [form, setForm] = useState({
    enquiryType: "",
    contactVia: "call",
    name: "",
    phone: "",
    email: "",
    message: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const firstFieldRef = useRef(null);

  useEffect(() => {
    const onKey = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    firstFieldRef.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const set = (key) => (event) =>
    setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const next = {};
    if (!form.enquiryType) next.enquiryType = "Choose an enquiry type.";
    if (!form.name.trim()) next.name = "Please give your name.";
    if (form.contactVia === "email") {
      if (!form.email.trim()) next.email = "An email address is needed to reply by email.";
    } else if (!form.phone.trim()) {
      next.phone = "A phone number is needed for that.";
    }

    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, itemCode: plate.code }),
      });

      if (res.ok) {
        setDone(true);
        return;
      }

      const body = await res.json().catch(() => ({}));
      setErrors(
        body.errors ?? { form: body.error ?? "That did not send. Please try again." }
      );
    } catch {
      setErrors({ form: "That did not send. Please check your connection." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-ink/85 p-3 sm:p-6 lg:items-center"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="enquiry-title"
        onClick={(event) => event.stopPropagation()}
        className="animate-fadeIn my-auto w-full max-w-[34rem] bg-paper px-6 py-6 outline-none sm:px-9 sm:py-8"
      >
        <div className="flex items-start justify-between gap-6">
          <h2 id="enquiry-title" className="text-title italic leading-tight">
            {plate.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mt-1 shrink-0 text-2xl leading-none text-earth transition-colors hover:text-bark"
          >
            &times;
          </button>
        </div>

        {done ? (
          <div className="mt-8 border-t border-hairline pt-8">
            <p className="prose-line text-soft">
              Thank you — the enquiry is with the salon, and someone will reach
              you by {form.contactVia === "whatsapp" ? "WhatsApp" : form.contactVia}.
            </p>
            <button type="button" onClick={onClose} className="rule-link script mt-8">
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="mt-7 space-y-5">
            <div>
              <label htmlFor="enquiry-type" className="sr-only">
                Inquiry type
              </label>
              <select
                id="enquiry-type"
                ref={firstFieldRef}
                value={form.enquiryType}
                onChange={set("enquiryType")}
                className={`${FIELD} ${form.enquiryType ? "text-ink" : "text-faint"}`}
              >
                <option value="">Inquiry Type</option>
                {ENQUIRY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              <FieldError message={errors.enquiryType} />
            </div>

            <fieldset>
              <legend className="text-title italic leading-tight">
                How should we contact you&nbsp;?
              </legend>

              <div className="mt-4 flex flex-wrap items-center gap-x-10 gap-y-3">
                {CONTACT_METHODS.map((method) => (
                  <label
                    key={method.id}
                    className="flex cursor-pointer items-center gap-2.5 text-ink"
                  >
                    <input
                      type="radio"
                      name="contactVia"
                      value={method.id}
                      checked={form.contactVia === method.id}
                      onChange={set("contactVia")}
                      className="h-4 w-4 accent-earth"
                    />
                    {method.label}
                  </label>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor="enquiry-name" className="sr-only">
                Name
              </label>
              <input
                id="enquiry-name"
                type="text"
                autoComplete="name"
                placeholder="Name"
                value={form.name}
                onChange={set("name")}
                className={FIELD}
              />
              <FieldError message={errors.name} />
            </div>

            <div>
              <label htmlFor="enquiry-phone" className="sr-only">
                Phone
              </label>
              <input
                id="enquiry-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="Phone"
                value={form.phone}
                onChange={set("phone")}
                className={FIELD}
              />
              <FieldError message={errors.phone} />
            </div>

            <div>
              <label htmlFor="enquiry-email" className="sr-only">
                Email
              </label>
              <input
                id="enquiry-email"
                type="email"
                autoComplete="email"
                placeholder="Email"
                value={form.email}
                onChange={set("email")}
                className={FIELD}
              />
              <FieldError message={errors.email} />
            </div>

            <div>
              <label htmlFor="enquiry-message" className="sr-only">
                Message
              </label>
              <textarea
                id="enquiry-message"
                rows={4}
                placeholder="Message"
                value={form.message}
                onChange={set("message")}
                className={`${FIELD} resize-y`}
              />
            </div>

            {errors.form && (
              <p role="alert" className="script text-bark">
                {errors.form}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="bg-earth px-5 py-2.5 text-xs sm:px-7 sm:py-3.5 sm:text-sm text-paper transition-colors hover:bg-bark disabled:opacity-60"
            >
              {submitting ? "Sending…" : "Request Details"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function FieldError({ message }) {
  if (!message) return null;
  return (
    <p role="alert" className="script mt-1.5 text-bark">
      {message}
    </p>
  );
}
