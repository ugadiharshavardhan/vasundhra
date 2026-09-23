"use client";

import { useEffect, useRef, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { BRANCHES } from "@/data/branches";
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
  OrnamentRule,
} from "@/components/PrivateViewingIcons";

/* How the miniature at the foot of the page dissolves. See where it is used.

   A band, not an ellipse. Every other miniature on the site fades from its
   own middle outwards, because every other miniature has its subject in
   the middle. This plate has the opposite build — peacock pillar hard
   against the left edge, pavilion at the top right, the lake along the
   foot, and nothing at all in the centre, where the booking used to sit —
   so a centre-out fade keeps the empty sky and dissolves every part of it
   that is drawn. Two tries at an ellipse showed exactly that: one cut the
   drawing off in straight lines, the next made it disappear.

   So it fades up and down only, and runs off both sides of the window
   instead of ending on them. An edge that is never on screen needs no
   fading, and the plate was drawn full-bleed to begin with. The band is
   struck low, where the lake is, and is gone before the footer under it
   and before the form above it. */
const FOOT_FADE =
  "linear-gradient(to bottom, transparent 46%, rgba(0, 0, 0, 0.3) 62%, #000 80%, rgba(0, 0, 0, 0.32) 95%, transparent 100%)";

/* A location card is the city's name and nothing else.

   It used to carry a drawing of the city's landmark above the name — the
   Charminar, a Mughal gateway, a gopuram — and under it what the salon is:
   Flagship Store, Store, Consultation Office. Both are gone, in that
   order. The drawings were the loudest thing in a form whose whole job is
   to be quick; the second line was a distinction between the three that a
   visitor choosing where to be seen does not need, and it made every card
   two lines tall to say it. The drawings are still in PrivateViewingIcons
   for whatever wants them next, and what each salon is is in branches.js,
   where the Stores section reads it. */

const EMPTY_FORM = { name: "", phone: "", date: "", time: "", viewingType: "" };

/* The order errors are walked in, so focus lands on the first one. */
const FIELD_IDS = {
  branch: `pv-branch-${BRANCHES[0].id}`,
  name: "pv-name",
  phone: "pv-phone",
  date: "pv-date",
  time: "pv-time",
  viewingType: "pv-type",
};

/* The booking card is set in a Garamond, as in the design; the site's own
   headings are Futura, so they are pointed at it explicitly. */
const SERIF = "[font-family:var(--font-garamond),Georgia,serif]";

/* No text colour here: each field sets ink or the placeholder tint itself,
   since a select shows its placeholder as a value.

   16px, never less: iPhone Safari zooms the page in on any field set
   smaller and leaves it zoomed, so the whole card looks as if it has
   spilled off the screen. `min-w-0` lets a field shrink with a narrow
   phone instead of pushing the card wider than it. */
const FIELD =
  "block h-[2.65rem] w-full min-w-0 rounded-[5px] border bg-[#fffdf9] text-base placeholder:text-[#a8998a] transition-[border-color,box-shadow] focus:border-earth focus:outline-none focus:ring-2 focus:ring-earth/15";
const PLACEHOLDER = "text-[#a8998a]";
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
    <label htmlFor={htmlFor} className="mb-1.5 block text-[0.98rem] text-ink/85">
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

function PrivateViewingContent({ fontClassName }) {
  const searchParams = useSearchParams();
  const branchParam = searchParams.get("branch");
  const piece = searchParams.get("piece") || "";

  const [branch, setBranch] = useState(() =>
    BRANCHES.some((b) => b.id === branchParam) ? branchParam : BRANCHES[0].id
  );

  const [prevBranchParam, setPrevBranchParam] = useState(branchParam);
  if (branchParam !== prevBranchParam) {
    setPrevBranchParam(branchParam);
    if (BRANCHES.some((b) => b.id === branchParam)) setBranch(branchParam);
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
    const found = validateBooking(payload);
    setErrors(found);

    const firstInvalid = Object.keys(FIELD_IDS).find((field) => found[field]);
    if (firstInvalid) {
      document.getElementById(FIELD_IDS[firstInvalid])?.focus();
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

  return (
    /* `isolate` is what the miniature below is multiplied against: it makes
       this <main> the stacking context, so the drawing blends into this
       page's own paper and stops at its edges rather than reaching the
       footer. `overflow-hidden` keeps it inside the page; it used to need a
       clip-path as well, because the painting was fixed to the viewport. */
    <main
      className={`relative isolate min-h-screen overflow-hidden bg-paper ${fontClassName ?? ""}`}
    >
      {/* The same painting (/miniatures/form.png) — peacock pillar left,
          pavilion top right, the lake along the foot — but no longer the
          page's background.

          It was drawn at full width, in full colour, fixed to the foot of
          the screen so it framed the booking as it scrolled. That made the
          form a card floating on a picture. Now it is a miniature, treated
          the way every other miniature on the site is (see .folio-motif in
          globals.css): drained of its colour to the line, multiplied into
          the paper so its own painted ground goes to the page's background,
          and dissolved out from the middle on every side so no edge of it
          is ever seen. It stands at the foot of the page, behind the form,
          and thins away into the paper long before it reaches it.

          It keeps the plate's own full width, so its left and right edges
          are off the window rather than on it (see FOOT_FADE), and only a
          band near its foot is ever visible.

          The filter is its own too: the standing one lifts a painting's
          washes past white, which on a plate this pale took the line with
          them. This lifts less, so the drawing survives as line. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 select-none"
      >
        <Image
          src="/miniatures/form.png"
          alt=""
          width={1136}
          height={1385}
          sizes="100vw"
          style={{
            "--motif": 0.55,
            filter: "grayscale(1) brightness(1.16) contrast(1.4) sepia(0.2)",
            maskImage: FOOT_FADE,
            WebkitMaskImage: FOOT_FADE,
          }}
          className="folio-motif h-auto w-full"
        />
      </div>

      <div className="relative pb-16 pt-6 sm:pb-24 sm:pt-12 lg:pb-28 lg:pt-16">
        <h1 className="sr-only">Book a private viewing</h1>

        <section
          className={`mx-auto w-full px-4 sm:max-w-[min(61rem,70%)] sm:px-0 ${SERIF}`}
        >
          {/* The card, and nothing else.

              A photograph captioned "More Than Jewellery" and a panel of
              three reasons to book used to stand beside it, and from xl the
              two shared a grid. They are gone: a visitor on this page has
              already decided, and the page they arrive on to book should be
              the booking. What the salons are is the Stores section's job,
              and why to come is the Experience page's. */}
          <div className="grid grid-cols-1">
            {/* ── The booking card ── */}
            <div
              ref={cardRef}
              className="scroll-mt-[calc(var(--header-h)+1.5rem)] self-start rounded-md border border-[#e9dfcf] bg-[#fcf9f4] px-5 py-7 shadow-[0_22px_48px_-30px_rgba(74,52,30,0.55)] sm:px-8 sm:pb-8 sm:pt-9 lg:px-10"
            >
              {booked ? (
                <div role="status" aria-live="polite">
                  <p className="text-[0.72rem] uppercase tracking-[0.3em] text-earth">
                    Request received
                  </p>
                  <h2
                    ref={confirmationRef}
                    tabIndex={-1}
                    className={`mt-2 text-[1.55rem] font-normal leading-tight tracking-normal focus:outline-none sm:text-[1.85rem] ${SERIF}`}
                  >
                    Thank you, {booked.name.split(" ")[0]}.
                  </h2>
                  <p className="mt-3 text-[1.02rem] leading-relaxed text-ink/75">
                    Our concierge will call you on {booked.phone} to confirm
                    your private viewing.
                  </p>

                  <dl className="mt-7 divide-y divide-[#eadfcf] border-y border-[#eadfcf] text-[0.98rem]">
                    {[
                      ["Reference", booked.reference],
                      ["Location", `${booked.branch_city} Salon`],
                      ["Date", formatBookingDate(booked.preferred_date)],
                      ["Time", booked.preferred_time],
                      ["Viewing", booked.viewing_type],
                    ].map(([term, value]) => (
                      <div key={term} className="flex items-baseline justify-between gap-6 py-3">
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
                    className="mt-8 flex h-12 w-full items-center justify-center rounded-[5px] border border-[#3b2a1c]/70 text-[1.02rem] font-semibold tracking-[0.03em] text-[#3b2a1c] transition-colors hover:bg-[#3b2a1c] hover:text-[#f7efe3]"
                  >
                    Book another viewing
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="@container">
                  <p className="text-[0.72rem] uppercase tracking-[0.3em] text-earth">
                    Book an appointment
                  </p>
                  <h2
                    id="pv-location-heading"
                    className={`mt-2 text-[1.55rem] font-normal leading-tight tracking-normal sm:text-[1.85rem] ${SERIF}`}
                  >
                    Choose your preferred location
                  </h2>
                  {piece && (
                    <p className="mt-2 text-[0.95rem] text-ink/65">
                      Regarding <span className="text-ink">{piece}</span>
                    </p>
                  )}

                  {/* ── Locations ── */}
                  <div
                    role="radiogroup"
                    aria-labelledby="pv-location-heading"
                    className="mt-6 grid grid-cols-1 gap-3 @min-[28rem]:grid-cols-3"
                  >
                    {BRANCHES.map((b) => {
                      const checked = branch === b.id;
                      return (
                        <label
                          key={b.id}
                          className={`relative flex cursor-pointer items-center rounded-md border py-3 pl-4 pr-11 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-1 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-earth @min-[28rem]:px-4 @min-[28rem]:py-4 ${checked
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
                          <span className="block min-w-0 text-[1.08rem] leading-snug text-ink">
                            {b.city}
                          </span>
                          {/* the radio mark */}
                          <span
                            aria-hidden="true"
                            className={`absolute right-3.5 top-1/2 flex h-[1.1rem] w-[1.1rem] -translate-y-1/2 items-center justify-center rounded-full border bg-[#fffdf9] ${checked ? "border-[#8f6436]" : "border-[#cbbba6]"
                              }`}
                          >
                            {checked && <span className="h-[0.55rem] w-[0.55rem] rounded-full bg-[#8f6436]" />}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  <FieldError id={`${FIELD_IDS.branch}-error`} message={errors.branch} />

                  {/* ── Name & phone ── */}
                  <div className="mt-6 grid grid-cols-1 gap-[1.1rem] @min-[28rem]:grid-cols-2 @min-[28rem]:gap-x-6 @min-[34rem]:gap-x-8">
                    <div>
                      <Label htmlFor="pv-name">Full Name</Label>
                      <input
                        id="pv-name"
                        type="text"
                        autoComplete="name"
                        placeholder="Your name"
                        value={form.name}
                        onChange={(e) => update("name", e.target.value)}
                        className={`${FIELD} ${fieldBorder(errors.name)} px-3.5 text-ink`}
                        {...describe("name", errors)}
                      />
                      <FieldError id="pv-name-error" message={errors.name} />
                    </div>

                    <div>
                      <Label htmlFor="pv-phone">Phone / WhatsApp</Label>
                      <div
                        className={`flex h-[2.65rem] overflow-hidden rounded-[5px] border bg-[#fffdf9] transition-[border-color,box-shadow] focus-within:border-earth focus-within:ring-2 focus-within:ring-earth/15 ${fieldBorder(errors.phone)}`}
                      >
                        <span className="flex shrink-0 items-center gap-2 border-r border-[#e2d6c5] px-3 text-base text-ink/80">
                          <IndiaFlag className="h-3 w-[1.125rem]" />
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
                          className="w-full min-w-0 flex-1 bg-transparent px-3 text-base text-ink placeholder:text-[#a8998a] focus:outline-none"
                          {...describe("phone", errors)}
                        />
                      </div>
                      <FieldError id="pv-phone-error" message={errors.phone} />
                    </div>
                  </div>

                  {/* ── Date & time ── */}
                  <div className="mt-[1.1rem] grid grid-cols-1 gap-[1.1rem] @min-[28rem]:grid-cols-2 @min-[28rem]:gap-x-6 @min-[34rem]:gap-x-8">
                    <div>
                      <Label htmlFor="pv-date">Preferred Date</Label>
                      <div className="relative">
                        <CalendarIcon className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-[1.15rem] w-[1.15rem] -translate-y-1/2 text-ink/70" />
                        {/* The native picker, dressed to match: its own
                            dd-mm-yyyy is hidden until focus so the field can
                            read "Select date", and its calendar button is
                            stretched over the whole field so a click anywhere
                            opens it. `appearance-none` and the left-aligned
                            value stop iPhone Safari drawing it as a centred
                            pill wider than the field. */}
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
                              /* already open, or not allowed here — the
                                 stretched calendar button still works */
                            }
                          }}
                          className={`peer ${FIELD} ${fieldBorder(errors.date)} relative appearance-none pl-10 pr-3 ${form.date ? "text-ink" : "text-transparent focus:text-ink"
                            } [&::-webkit-date-and-time-value]:text-left [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0`}
                          {...describe("date", errors)}
                        />
                        {!form.date && (
                          <span
                            aria-hidden="true"
                            className={`pointer-events-none absolute left-10 top-1/2 -translate-y-1/2 text-base ${PLACEHOLDER} peer-focus:hidden`}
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
                        <ClockIcon className="pointer-events-none absolute left-3.5 top-1/2 h-[1.15rem] w-[1.15rem] -translate-y-1/2 text-ink/70" />
                        <select
                          id="pv-time"
                          value={form.time}
                          onChange={(e) => update("time", e.target.value)}
                          className={`${FIELD} ${fieldBorder(errors.time)} appearance-none pl-10 pr-10 ${form.time ? "text-ink" : PLACEHOLDER} [&>option]:text-ink`}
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
                        <ChevronDownIcon className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/70" />
                      </div>
                      <FieldError id="pv-time-error" message={errors.time} />
                    </div>
                  </div>

                  {/* ── Type of viewing ── */}
                  <div className="mt-[1.1rem]">
                    <Label htmlFor="pv-type">Type of Viewing</Label>
                    <div className="relative">
                      <select
                        id="pv-type"
                        value={form.viewingType}
                        onChange={(e) => update("viewingType", e.target.value)}
                        className={`${FIELD} ${fieldBorder(errors.viewingType)} appearance-none pl-3.5 pr-10 ${form.viewingType ? "text-ink" : PLACEHOLDER} [&>option]:text-ink`}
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
                      <ChevronDownIcon className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/70" />
                    </div>
                    <FieldError id="pv-type-error" message={errors.viewingType} />
                  </div>

                  {serverError && (
                    <p role="alert" className="mt-6 rounded-[5px] border border-[#e3b9b1] bg-[#fbeeeb] px-4 py-3 text-[0.95rem] text-[#8f2f24]">
                      {serverError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={sending}
                    className="group relative mt-7 flex h-12 w-full items-center justify-center rounded-[5px] bg-[#3b2a1c] px-12 text-[1.05rem] font-semibold tracking-[0.03em] text-[#f7efe3] shadow-[0_12px_26px_-16px_rgba(59,42,28,0.95)] transition-colors hover:bg-[#4b3624] disabled:cursor-wait disabled:opacity-85"
                  >
                    {sending ? (
                      <>
                        <span className="mr-3 inline-block h-4 w-4 animate-spin rounded-full border-2 border-[#f7efe3] border-t-transparent" />
                        Sending your request
                      </>
                    ) : (
                      <>
                        Request Appointment
                        <ArrowRightIcon className="absolute right-5 h-5 w-5 transition-transform group-hover:translate-x-1" />
                      </>
                    )}
                  </button>
                </form>
              )}

              <OrnamentRule className="mt-8 text-earth" />
              <p className="mt-4 text-center text-[0.7rem] uppercase tracking-[0.24em] text-earth/85 sm:tracking-[0.38em]">
                Exclusive. Personal. Memorable.
              </p>
            </div>

          </div>
        </section>
      </div>
    </main>
  );
}

export function PrivateViewingPageClient({ fontClassName }) {
  return (
    <Suspense fallback={<div className="py-24 text-center text-soft">Loading private viewing...</div>}>
      <PrivateViewingContent fontClassName={fontClassName} />
    </Suspense>
  );
}
