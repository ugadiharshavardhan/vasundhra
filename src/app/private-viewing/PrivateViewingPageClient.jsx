"use client";

import { useEffect, useRef, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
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
  ArmchairIcon,
  ArrowRightIcon,
  CalendarIcon,
  CharminarDrawing,
  ChevronDownIcon,
  ClockIcon,
  DiamondIcon,
  GatewayDrawing,
  GopuramDrawing,
  IndiaFlag,
  OrnamentRule,
  StarIcon,
} from "@/components/PrivateViewingIcons";

/* The head of the painting fades into the paper, so there is no seam
   where it starts when the booking runs taller than the plate. */
const PLATE_FEATHER = "linear-gradient(to bottom, transparent 0%, #000 6%)";

/* How each salon is shown on its card. `kind` in branches.js is written for
   the store cards elsewhere and runs longer than these cards have room for. */
const LOCATION_CARDS = {
  hyderabad: { kind: "Flagship Store", Drawing: CharminarDrawing },
  vijayawada: { kind: "Store", Drawing: GatewayDrawing },
  visakhapatnam: { kind: "Consultation Office", Drawing: GopuramDrawing },
};

const REASONS = [
  { Icon: DiamondIcon, label: "Personalised Attention" },
  { Icon: ArmchairIcon, label: "A Comfortable, Private Setting" },
  { Icon: StarIcon, label: "Access to Exclusive Collections" },
];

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
    /* `clip-path` keeps the fixed painting below (phones and tablets)
       inside this page: without it, it would show over the footer. It does
       not become the painting's containing block, so the painting still
       stays put while the page scrolls. */
    <main
      className={`relative grid min-h-screen grid-cols-1 overflow-hidden bg-paper [clip-path:inset(0)] ${fontClassName ?? ""}`}
    >
      {/* The painted plate (/miniatures/form.png): peacock pillar on the
          left, pavilion top right, the lake along the foot, an empty sky
          in the middle for the booking to sit in. It is always drawn at
          full width and never stretched or cropped at the sides.

          Phones and tablets: fixed to the foot of the screen, so the
          painting stays in view and frames the booking as it scrolls past,
          and the bottom padding opens the whole scene out below the last
          card. On a tablet the content column is narrow enough that the
          peacock and the pavilion stay visible either side of it.

          From lg: it shares one grid cell with the content, so the page is
          never shorter than the painting, and sits at the page's foot, so
          the lake meets the footer. The content keeps inside the clear
          middle (70% of the width) and stops above the lake (the 32% bottom
          padding, measured against the same width as the painting). */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 select-none lg:static lg:col-start-1 lg:row-start-1 lg:self-end"
      >
        <Image
          src="/miniatures/form.png"
          alt=""
          width={1136}
          height={1385}
          sizes="100vw"
          style={{ maskImage: PLATE_FEATHER, WebkitMaskImage: PLATE_FEATHER }}
          className="h-auto w-full"
        />
      </div>

      <div className="relative col-start-1 row-start-1 pb-[112vw] pt-6 sm:pb-[32%] sm:pt-12 lg:pt-16">
        <h1 className="sr-only">Book a private viewing</h1>

        <section
          className={`mx-auto w-full px-4 sm:max-w-[min(61rem,70%)] sm:px-0 ${SERIF}`}
        >
          {/* Side by side from xl. The card keeps its own height and the
              column beside it stretches to meet it, so the two end level. */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.44fr)_minmax(0,1fr)]">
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
                    className={`mt-2 text-[1.55rem] font-normal leading-tight tracking-normal text-ink focus:outline-none sm:text-[1.85rem] ${SERIF}`}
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
                    className={`mt-2 text-[1.55rem] font-normal leading-tight tracking-normal text-ink sm:text-[1.85rem] ${SERIF}`}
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
                      const card = LOCATION_CARDS[b.id] ?? { kind: b.kind, Drawing: CharminarDrawing };
                      const checked = branch === b.id;
                      return (
                        <label
                          key={b.id}
                          className={`relative flex cursor-pointer items-center gap-4 rounded-md border py-3 pl-4 pr-11 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-1 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-earth @min-[28rem]:flex-col @min-[28rem]:gap-0 @min-[28rem]:px-2 @min-[28rem]:pb-4 @min-[28rem]:pt-5 @min-[28rem]:text-center ${checked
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
                          <card.Drawing className="h-11 w-14 shrink-0 @min-[28rem]:h-[3.6rem] @min-[28rem]:w-[4.5rem]" />
                          <span className="min-w-0 @min-[28rem]:mt-2.5">
                            <span className="block text-[1.08rem] leading-snug text-ink">{b.city}</span>
                            <span className="block text-[0.92rem] leading-snug text-ink/70">
                              {card.kind}
                            </span>
                          </span>
                          {/* the radio mark */}
                          <span
                            aria-hidden="true"
                            className={`absolute right-3.5 top-1/2 flex h-[1.1rem] w-[1.1rem] -translate-y-1/2 items-center justify-center rounded-full border bg-[#fffdf9] @min-[28rem]:right-2.5 @min-[28rem]:top-2.5 @min-[28rem]:translate-y-0 ${checked ? "border-[#8f6436]" : "border-[#cbbba6]"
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

            {/* ── Beside it ── */}
            <aside className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:flex xl:flex-col">
              <figure className="relative isolate min-h-[15rem] overflow-hidden rounded-md border border-[#e9dfcf] shadow-[0_22px_48px_-30px_rgba(74,52,30,0.55)] xl:aspect-[4/3] xl:min-h-0 xl:shrink-0">
                <Image
                  src="/photos/web/full/VD_12.03.25_97700R.webp"
                  alt="A gold choker and temple coin necklace worn over purple silk"
                  fill
                  sizes="(min-width: 1280px) 26rem, (min-width: 1024px) 35vw, (min-width: 640px) 70vw, 100vw"
                  className="object-cover object-[50%_56%]"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#1b120b]/85 via-[#1b120b]/40 to-transparent" />
                <figcaption className="absolute inset-y-0 left-0 flex max-w-[64%] flex-col justify-center px-7 sm:px-8">
                  <p className="text-[1.9rem] leading-[1.08] text-[#f6ecdc]">
                    More Than
                    <br />
                    Jewellery
                  </p>
                  <p className="mt-3 line-clamp-2 text-[0.98rem] leading-snug text-[#f6ecdc]/85">
                    A closer connection with what&rsquo;s rare.
                  </p>
                </figcaption>
              </figure>

              <div className="flex flex-col rounded-md border border-[#e9dfcf] bg-[#fcf9f4] px-7 py-8 shadow-[0_22px_48px_-30px_rgba(74,52,30,0.55)] sm:px-8 xl:flex-1">
                <h2 className={`text-[1.6rem] font-normal leading-tight tracking-normal text-ink sm:text-[1.8rem] ${SERIF}`}>
                  Why a Private Viewing?
                </h2>
                <ul className="mt-6 space-y-4">
                  {REASONS.map(({ Icon, label }) => (
                    <li key={label} className="flex items-center gap-5">
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#e3d5c1] bg-[#fbf5ec] text-earth">
                        <Icon className="h-6 w-6" />
                      </span>
                      <span className="text-[1.1rem] leading-snug text-ink/90">{label}</span>
                    </li>
                  ))}
                </ul>
                <OrnamentRule className="mt-auto pt-8 text-earth" />
                <Link
                  href="/#our-store"
                  className="mx-auto mt-5 flex w-fit items-center gap-2 font-body text-[0.8rem] tracking-[0.06em] text-ink/85 transition-colors hover:text-earth"
                >
                  <span className="underline decoration-ink/35 underline-offset-[5px]">
                    Explore Our Locations
                  </span>
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </div>
            </aside>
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
