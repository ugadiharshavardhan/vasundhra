/* What a private viewing booking may contain.

   Shared by the page that asks, the route that checks and the dashboard that
   edits, so the three can never disagree about what a valid booking is. */

import { BRANCHES } from "./branches";

export const VIEWING_TYPES = [
  "Bridal & Wedding Jewellery",
  "Diamonds & Solitaires",
  "Polki & Heritage Jewellery",
  "Bespoke Design Consultation",
  "Gifting & Occasion Pieces",
  "Valuation & Restoration",
];

/* Each slot is the time the viewing starts, inside the salons' hours in
   branches.js: Mon – Sat 11am – 7pm, Sunday 11:30am – 5:30pm. */
const WEEKDAY_SLOTS = [
  "11:00 AM",
  "12:00 PM",
  "1:00 PM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
  "5:00 PM",
  "6:00 PM",
];

const SUNDAY_SLOTS = [
  "11:30 AM",
  "12:30 PM",
  "1:30 PM",
  "2:30 PM",
  "3:30 PM",
  "4:30 PM",
];

/* Every slot on any day, for the dashboard, where staff may move a booking. */
export const ALL_TIME_SLOTS = [...WEEKDAY_SLOTS, ...SUNDAY_SLOTS];

export const BOOKING_STATUSES = ["new", "confirmed", "completed", "cancelled"];

/* How far ahead a guest may book. */
const BOOKING_WINDOW_DAYS = 180;

const isIsoDate = (date) => /^\d{4}-\d{2}-\d{2}$/.test(date || "");

/* Noon UTC, so the weekday cannot slip a day either way in any timezone. */
const asNoonUtc = (date) => new Date(`${date}T12:00:00Z`);

export function slotsFor(date) {
  if (!isIsoDate(date)) return WEEKDAY_SLOTS;
  return asNoonUtc(date).getUTCDay() === 0 ? SUNDAY_SLOTS : WEEKDAY_SLOTS;
}

/* Today on the salons' calendar, not the visitor's, as "YYYY-MM-DD". */
export function todayInIndia(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function lastBookableDate(now = new Date()) {
  const last = asNoonUtc(todayInIndia(now));
  last.setUTCDate(last.getUTCDate() + BOOKING_WINDOW_DAYS);
  return last.toISOString().slice(0, 10);
}

/* "Sat, 12 Sep 2026" */
export function formatBookingDate(date) {
  if (!isIsoDate(date)) return date || "";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(asNoonUtc(date));
}

/* The form's phone field sits behind a fixed +91, so it asks for an Indian
   mobile: ten digits, the first 6 – 9. A pasted "+91 …" or leading 0 is
   forgiven. Returns "+91 98765 43210", or null when it is not a mobile. */
export function normaliseIndianMobile(input) {
  let digits = String(input ?? "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  if (!/^[6-9]\d{9}$/.test(digits)) return null;
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
}

export const branchById = (id) => BRANCHES.find((b) => b.id === id);

/* One set of rules for both sides of the wire. Returns { field: message }
   and is empty when the booking can be taken. */
export function validateBooking(booking, now = new Date(), branches = BRANCHES) {
  const errors = {};
  const name = String(booking.name ?? "").trim();
  const email = String(booking.email ?? "").trim();
  const date = String(booking.date ?? "");
  const time = String(booking.time ?? "");

  if (!branches.some((branch) => branch.id === booking.branch)) errors.branch = "Please choose a location.";

  if (name.length < 2) errors.name = "Please enter your name.";

  if (!normaliseIndianMobile(booking.phone)) {
    errors.phone = "Please enter a 10-digit mobile number.";
  }

  if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    errors.email = "Please enter a valid email address.";
  }

  if (!isIsoDate(date)) {
    errors.date = "Please choose a date.";
  } else if (date < todayInIndia(now)) {
    errors.date = "Please choose today or a later date.";
  } else if (date > lastBookableDate(now)) {
    errors.date = "Please choose a date within the next six months.";
  }

  if (!time) {
    errors.time = "Please choose a time.";
  } else if (!slotsFor(date).includes(time)) {
    errors.time = "That time is not available on this day.";
  }

  if (!VIEWING_TYPES.includes(booking.viewingType)) {
    errors.viewingType = "Please choose a type of viewing.";
  }

  return errors;
}
