"use client";

import { useEffect, useRef, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  VIEWING_TYPES,
  formatBookingDate,
  lastBookableDate,
  slotsFor,
  todayInIndia,
  validateBooking,
} from "@/data/privateViewing";
import {
  ArrowRightIcon,
  CalendarIcon,
  ChevronDownIcon,
  ClockIcon,
  IndiaFlag,
} from "@/components/PrivateViewingIcons";

const EMPTY_FORM = { name: "", phone: "", email: "", message: "", date: "", time: "", viewingType: "" };

/* The order errors are walked in, so focus lands on the first one. */
const FIELD_IDS = {
  branch: "pv-branch-group",
  name: "pv-name",
  phone: "pv-phone",
  email: "pv-email",
  date: "pv-date",
  time: "pv-time",
  viewingType: "pv-type",
};

const FIELD =
  "block h-12 w-full min-w-0 rounded-none border bg-[#fffdf9] text-base placeholder:text-[#786c60] transition-[border-color,box-shadow] focus:border-earth focus:outline-none focus:ring-2 focus:ring-earth/15";
const PLACEHOLDER = "text-[#786c60]";
const fieldBorder = (error) =>
  error ? "border-[#b8463a]" : "border-[#e2d6c5] hover:border-[#cdbba4]";

/* Ten digits at most, grouped 5 + 5 as the placeholder shows. A pasted
   "+91 …" or leading 0 is dropped rather than eating two digits. */
function formatPhone(input) {
  let digits = input.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  digits = digits.slice(0, 10);
  return digits.length > 5 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits;
}

function Label({ htmlFor, children }) {
  return (
    <label htmlFor={htmlFor} className="mb-1 sm:mb-1.5 block text-xs sm:text-[0.98rem] text-ink/85 font-medium">
      {children}
    </label>
  );
}

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-[0.85rem] text-[#a8392d]">
      {message}
    </p>
  );
}

/* a11y props for a field that may carry an error */
const describe = (field, errors) =>
  errors[field]
    ? { "aria-invalid": true, "aria-describedby": `${FIELD_IDS[field]}-error` }
    : {};

function PrivateViewingContent({ branches }) {
  const searchParams = useSearchParams();
  const branchParam = searchParams.get("branch");
  const piece = searchParams.get("piece") || "";

  const [branch, setBranch] = useState(() =>
    branches.some((b) => b.id === branchParam) ? branchParam : branches[0]?.id ?? ""
  );

  const [prevBranchParam, setPrevBranchParam] = useState(branchParam);
  if (branchParam !== prevBranchParam) {
    setPrevBranchParam(branchParam);
    if (branches.some((b) => b.id === branchParam)) setBranch(branchParam);
  }

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [serverError, setServerError] = useState("");
  const [booked, setBooked] = useState(null);

  const cardRef = useRef(null);
  const confirmationRef = useRef(null);

  useEffect(() => {
    if (!booked) return;
    cardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    confirmationRef.current?.focus({ preventScroll: true });
  }, [booked]);

  const today = todayInIndia();
  const lastDay = lastBookableDate();
  const slots = slotsFor(form.date);

  const clearError = (field) => {
    if (!errors[field]) return;
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const update = (field, value) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      /* Sunday keeps different hours, so a time picked for another day may
         not exist on the new one. */
      if (field === "date" && next.time && !slotsFor(value).includes(next.time)) {
        next.time = "";
      }
      return next;
    });
    clearError(field);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    const payload = { branch, ...form, piece };
    const found = validateBooking(payload, new Date(), branches);
    setErrors(found);

    const firstInvalid = Object.keys(FIELD_IDS).find((field) => found[field]);
    if (firstInvalid) {
      document.getElementById(firstInvalid === "branch" ? `pv-branch-${branches[0]?.id}` : FIELD_IDS[firstInvalid])?.focus();
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/private-viewings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));

      if (res.status === 422 && json.errors) {
        setErrors(json.errors);
        return;
      }
      if (!res.ok) throw new Error(json.error);

      setBooked(json.booking);
    } catch (err) {
      setServerError(
        err.message ||
        "We couldn't send your request. Please try again, or call the salon."
      );
    } finally {
      setSending(false);
    }
  };

  const bookAnother = () => {
    setBooked(null);
    setForm(EMPTY_FORM);
    setErrors({});
  };

  const selectedBranch = branches.find((item) => item.id === branch);

  return (
    <main className="pv-page">
      <div className="pv-layout">
        <section ref={cardRef} className="pv-booking" aria-label="Appointment request">
              {booked ? (
                <div role="status" aria-live="polite">
                  <p className="text-[0.68rem] uppercase tracking-[0.25em] text-earth sm:text-[0.72rem] sm:tracking-[0.3em]">
                    Request received
                  </p>
                  <h1
                    ref={confirmationRef}
                    tabIndex={-1}
                    className={`mt-1.5 sm:mt-2 text-[1.3rem] font-normal leading-tight tracking-normal focus:outline-none sm:text-[1.85rem]`}
                  >
                    Thank you, {booked.name.split(" ")[0]}.
                  </h1>
                  <p className="mt-2.5 sm:mt-3 text-[0.92rem] sm:text-[1.02rem] leading-relaxed text-ink/75">
                    Thank you for your enquiry. Our team will call you on {booked.phone} to confirm availability and arrange your visit.
                  </p>

                  <dl className="mt-5 sm:mt-7 divide-y divide-[#eadfcf] border-y border-[#eadfcf] text-xs sm:text-[0.98rem]">
                    {[
                      ["Reference", booked.reference],
                      ["Location", `${booked.branch_city} Salon`],
                      ["Date", formatBookingDate(booked.preferred_date)],
                      ["Time", booked.preferred_time],
                      ["Viewing", booked.viewing_type],
                    ].map(([term, value]) => (
                      <div key={term} className="flex items-baseline justify-between gap-4 sm:gap-6 py-2.5 sm:py-3">
                        <dt className="text-ink/60">{term}</dt>
                        <dd
                          className={`text-right ${term === "Reference" ? "font-semibold tracking-wide text-earth" : "text-ink"}`}
                        >
                          {value}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  <button
                    type="button"
                    onClick={bookAnother}
                    className="mt-6 sm:mt-8 flex h-10 sm:h-12 w-full items-center justify-center rounded-none border border-[#3b2a1c]/70 text-xs sm:text-[1.02rem] font-semibold tracking-[0.03em] text-[#3b2a1c] transition-colors hover:bg-[#34211c] hover:text-[#f7efe3]"
                  >
                    Book another viewing
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="@container">
                  <p className="text-[0.68rem] uppercase tracking-[0.25em] text-earth sm:text-[0.72rem] sm:tracking-[0.3em]">
                    Appointments
                  </p>
                  <h1
                    id="pv-location-heading"
                    className={`mt-1.5 sm:mt-2 text-[1.3rem] font-normal leading-tight tracking-normal sm:text-[1.85rem]`}
                  >
                    Request a private viewing
                  </h1>
                  {piece && (
                    <p className="mt-1.5 sm:mt-2 text-xs sm:text-[0.95rem] text-ink/65">
                      Regarding <span className="text-ink">{piece}</span>
                    </p>
                  )}

                  {/* ── Locations (All 3 in 1 row on mobile, complete names in small size) ── */}
                  <div
                    role="radiogroup"
                    aria-label="Preferred store"
                    aria-describedby={errors.branch ? "pv-branch-group-error" : undefined}
                    className="pv-locations"
                  >
                    {branches.map((b) => {
                      const checked = branch === b.id;
                      return (
                        <label
                          key={b.id}
                          className={`relative flex min-h-12 cursor-pointer items-center justify-between border px-3 py-2.5 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-1 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-earth ${checked
                            ? "border-[#a8763f] bg-[#f6ecdf] shadow-[0_0_0_1px_#a8763f]"
                            : "border-[#e6dccd] bg-[#fffdf9] hover:border-[#cdbba4]"
                            }`}
                        >
                          <input
                            id={`pv-branch-${b.id}`}
                            type="radio"
                            name="branch"
                            value={b.id}
                            checked={checked}
                            onChange={() => {
                              setBranch(b.id);
                              clearError("branch");
                            }}
                            className="sr-only"
                          />
                          <span className="block min-w-0 text-base leading-tight text-ink">
                            {b.city}
                          </span>
                          {/* the radio mark */}
                          <span
                            aria-hidden="true"
                            className={`shrink-0 ml-1 sm:ml-2 flex h-3 w-3 sm:h-[1.1rem] sm:w-[1.1rem] items-center justify-center rounded-full border bg-[#fffdf9] ${checked ? "border-[#8f6436]" : "border-[#cbbba6]"
                              }`}
                          >
                            {checked && <span className="h-1.5 w-1.5 sm:h-[0.55rem] sm:w-[0.55rem] rounded-full bg-[#8f6436]" />}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  <FieldError id={`${FIELD_IDS.branch}-error`} message={errors.branch} />

                  {/* ── Name & phone ── */}
                  <div className="mt-3.5 sm:mt-6 grid grid-cols-1 gap-2.5 sm:gap-[1.1rem] sm:grid-cols-2 sm:gap-x-6 lg:gap-x-8">
                    <div>
                      <Label htmlFor="pv-name">Full Name</Label>
                      <input
                        id="pv-name"
                        type="text"
                        autoComplete="name"
                        placeholder="Your name"
                        value={form.name}
                        onChange={(e) => update("name", e.target.value)}
                        className={`${FIELD} ${fieldBorder(errors.name)} px-2.5 sm:px-3.5 text-ink`}
                        {...describe("name", errors)}
                      />
                      <FieldError id="pv-name-error" message={errors.name} />
                    </div>

                    <div>
                      <Label htmlFor="pv-phone">Phone number</Label>
                      <div
                        className={`flex h-12 overflow-hidden rounded-none border bg-[#fffdf9] transition-[border-color,box-shadow] focus-within:border-earth focus-within:ring-2 focus-within:ring-earth/15 ${fieldBorder(errors.phone)}`}
                      >
                        <span className="flex shrink-0 items-center gap-1.5 sm:gap-2 border-r border-[#e2d6c5] px-2 sm:px-3 text-base text-ink/80">
                          <IndiaFlag className="h-2.5 w-3.5 sm:h-3 sm:w-[1.125rem]" />
                          +91
                        </span>
                        <input
                          id="pv-phone"
                          type="tel"
                          inputMode="numeric"
                          autoComplete="tel-national"
                          placeholder="98765 43210"
                          value={form.phone}
                          onChange={(e) => update("phone", formatPhone(e.target.value))}
                          className="w-full min-w-0 flex-1 bg-transparent px-2.5 sm:px-3 text-base text-ink placeholder:text-[#786c60] focus:outline-none"
                          {...describe("phone", errors)}
                        />
                      </div>
                      <FieldError id="pv-phone-error" message={errors.phone} />
                    </div>
                  </div>

                  <div className="mt-4">
                    <Label htmlFor="pv-email">Email address (optional)</Label>
                    <input id="pv-email" type="email" autoComplete="email" maxLength={254}
                      value={form.email} onChange={(e) => update("email", e.target.value)}
                      className={`${FIELD} ${fieldBorder(errors.email)} px-3 text-ink`}
                      {...describe("email", errors)} />
                    <FieldError id="pv-email-error" message={errors.email} />
                  </div>

                  {/* ── Date & time ── */}
                  <div className="mt-2.5 sm:mt-[1.1rem] grid grid-cols-1 gap-2.5 sm:gap-[1.1rem] sm:grid-cols-2 sm:gap-x-6 lg:gap-x-8">
                    <div>
                      <Label htmlFor="pv-date">Preferred Date</Label>
                      <div className="relative">
                        <CalendarIcon className="pointer-events-none absolute left-2.5 sm:left-3.5 top-1/2 z-10 h-3.5 w-3.5 sm:h-[1.15rem] sm:w-[1.15rem] -translate-y-1/2 text-ink/70" />
                        <input
                          id="pv-date"
                          type="date"
                          min={today}
                          max={lastDay}
                          value={form.date}
                          onChange={(e) => update("date", e.target.value)}
                          onClick={(e) => {
                            try {
                              e.currentTarget.showPicker?.();
                            } catch {
                              /* already open, or not allowed here */
                            }
                          }}
                          className={`peer ${FIELD} ${fieldBorder(errors.date)} relative appearance-none pl-8 sm:pl-10 pr-2.5 sm:pr-3 ${form.date ? "text-ink" : "text-transparent focus:text-ink"
                            } [&::-webkit-date-and-time-value]:text-left [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0`}
                          {...describe("date", errors)}
                        />
                        {!form.date && (
                          <span
                            aria-hidden="true"
                            className={`pointer-events-none absolute left-8 sm:left-10 top-1/2 -translate-y-1/2 text-base ${PLACEHOLDER} peer-focus:hidden`}
                          >
                            Select date
                          </span>
                        )}
                      </div>
                      <FieldError id="pv-date-error" message={errors.date} />
                    </div>

                    <div>
                      <Label htmlFor="pv-time">Preferred Time</Label>
                      <div className="relative">
                        <ClockIcon className="pointer-events-none absolute left-2.5 sm:left-3.5 top-1/2 h-3.5 w-3.5 sm:h-[1.15rem] sm:w-[1.15rem] -translate-y-1/2 text-ink/70" />
                        <select
                          id="pv-time"
                          value={form.time}
                          onChange={(e) => update("time", e.target.value)}
                          className={`${FIELD} ${fieldBorder(errors.time)} appearance-none pl-8 sm:pl-10 pr-7 sm:pr-10 ${form.time ? "text-ink" : PLACEHOLDER} [&>option]:text-ink`}
                          {...describe("time", errors)}
                        >
                          <option value="" disabled>
                            Select time
                          </option>
                          {slots.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))}
                        </select>
                        <ChevronDownIcon className="pointer-events-none absolute right-2.5 sm:right-3.5 top-1/2 h-3.5 w-3.5 sm:h-4 sm:w-4 -translate-y-1/2 text-ink/70" />
                      </div>
                      <FieldError id="pv-time-error" message={errors.time} />
                    </div>
                  </div>

                  {/* ── Type of viewing ── */}
                  <div className="mt-2.5 sm:mt-[1.1rem]">
                    <Label htmlFor="pv-type">What would you like to explore?</Label>
                    <div className="relative">
                      <select
                        id="pv-type"
                        value={form.viewingType}
                        onChange={(e) => update("viewingType", e.target.value)}
                        className={`${FIELD} ${fieldBorder(errors.viewingType)} appearance-none pl-2.5 sm:pl-3.5 pr-7 sm:pr-10 ${form.viewingType ? "text-ink" : PLACEHOLDER} [&>option]:text-ink`}
                        {...describe("viewingType", errors)}
                      >
                        <option value="" disabled>
                          Select an option
                        </option>
                        {VIEWING_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                      <ChevronDownIcon className="pointer-events-none absolute right-2.5 sm:right-3.5 top-1/2 h-3.5 w-3.5 sm:h-4 sm:w-4 -translate-y-1/2 text-ink/70" />
                    </div>
                    <FieldError id="pv-type-error" message={errors.viewingType} />
                  </div>

                  <div className="mt-4">
                    <Label htmlFor="pv-message">Anything else we should know? (optional)</Label>
                    <textarea id="pv-message" rows={3} maxLength={1000} value={form.message}
                      onChange={(e) => update("message", e.target.value)}
                      placeholder="Tell us about the occasion, collection or piece you have in mind."
                      className="block w-full resize-y border border-gold/45 bg-leaf p-3 text-base text-ink" />
                  </div>

                  {serverError && (
                    <p role="alert" className="mt-4 sm:mt-6 rounded-none border border-[#e3b9b1] bg-[#fbeeeb] px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-[0.95rem] text-[#8f2f24]">
                      {serverError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={sending}
                    className="group relative mt-5 sm:mt-7 flex h-10 sm:h-12 w-full items-center justify-center rounded-none bg-[#34211c] px-6 sm:px-12 text-xs sm:text-[1.05rem] font-semibold tracking-[0.03em] text-[#f7efe3] shadow-[0_12px_26px_-16px_rgba(59,42,28,0.95)] transition-colors hover:bg-[#4b3624] disabled:cursor-wait disabled:opacity-85"
                  >
                    {sending ? (
                      <>
                        <span className="mr-2 sm:mr-3 inline-block h-3.5 w-3.5 sm:h-4 sm:w-4 animate-spin rounded-full border-2 border-[#f7efe3] border-t-transparent" />
                        Sending your request
                      </>
                    ) : (
                      <>
                        Request an appointment
                        <ArrowRightIcon className="absolute right-3.5 sm:right-5 h-4 w-4 sm:h-5 sm:w-5 transition-transform group-hover:translate-x-1" />
                      </>
                    )}
                  </button>
                </form>
              )}

        </section>
        <aside className="pv-showroom" aria-labelledby="pv-showroom-title">
          <p className="stamp">Your selected showroom</p>
          <h2 id="pv-showroom-title">{selectedBranch?.city ?? "Choose a showroom"}</h2>
          {selectedBranch && (
            <>
              <p>{selectedBranch.lines.join(" ")}</p>
              {selectedBranch.map_link && (
                <a className="salon-text-link" href={selectedBranch.map_link} target="_blank" rel="noreferrer">
                  Get directions <span aria-hidden="true">↗</span>
                </a>
              )}
            </>
          )}
          <p className="pv-confirmation-note">The salon team will call to confirm your appointment.</p>
        </aside>
      </div>
    </main>
  );
}

export function PrivateViewingPageClient({ branches }) {
  return (
    <Suspense fallback={<div className="py-24 text-center text-soft">Loading private viewing…</div>}>
      <PrivateViewingContent branches={branches} />
    </Suspense>
  );
}
