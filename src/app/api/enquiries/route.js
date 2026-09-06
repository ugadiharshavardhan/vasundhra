import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

import { getPlates } from "@/lib/jewellery";

/* Where the Request Details form goes.
   ══════════════════════════════════════════════════════════════════════

   Written with the service role key, from the server, rather than by the
   browser with the anon key. The table has an insert policy for anon so the
   floor is safe either way, but routing it through here is what lets the
   piece be checked against the real catalogue and the payload be trimmed to
   the columns that exist — neither of which a browser can be trusted to do.

   There is deliberately no GET. Enquiries carry names and phone numbers;
   they are written by the public and read only in the dashboard. */

const CONTACT = new Set(["call", "whatsapp", "email"]);

export const ENQUIRY_TYPES = [
  "Price and availability",
  "Book a private viewing",
  "Customise this piece",
  "Certification and valuation",
  "Something else",
];

const str = (value, max) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Malformed request." }, { status: 400 });
  }

  const name = str(body.name, 120);
  const phone = str(body.phone, 32);
  const email = str(body.email, 200);
  const message = str(body.message, 2000);
  const contactVia = str(body.contactVia, 20).toLowerCase();
  const enquiryType = str(body.enquiryType, 120);
  const itemCode = str(body.itemCode, 40);

  /* The piece is looked up rather than taken on the browser's word, so the
     enquiry names something the shop actually sells and the title on it is
     the catalogue's, not whatever was posted. */
  const plate = (await getPlates()).find((p) => p.code === itemCode);

  const errors = {};
  if (!plate) errors.itemCode = "Unknown piece.";
  if (!name) errors.name = "Please give your name.";
  if (!CONTACT.has(contactVia)) errors.contactVia = "Choose how to be contacted.";
  if (!ENQUIRY_TYPES.includes(enquiryType)) errors.enquiryType = "Choose an enquiry type.";

  /* Whichever way they asked to be reached has to be reachable. Asking for a
     call and leaving the phone blank is the one mistake this form invites. */
  if (contactVia === "email") {
    if (!email) errors.email = "An email address is needed to reply by email.";
    else if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = "That email does not look right.";
  } else if (!phone) {
    errors.phone = "A phone number is needed for that.";
  } else if (!/^[0-9+\s()-]{8,20}$/.test(phone)) {
    errors.phone = "That phone number does not look right.";
  }

  if (Object.keys(errors).length) {
    return NextResponse.json({ errors }, { status: 422 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    /* No database configured yet. The enquiry is still real, so it is logged
       rather than silently dropped, and the visitor is not shown a failure
       for something that is the operator's to fix. */
    console.warn("[enquiry] Supabase not configured — not persisted:", {
      itemCode,
      name,
      contactVia,
    });
    return NextResponse.json({ ok: true, persisted: false });
  }

  const db = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { error } = await db.from("item_enquiries").insert({
    item_code: plate.code,
    item_title: plate.title,
    enquiry_type: enquiryType,
    contact_via: contactVia,
    name,
    phone: phone || null,
    email: email || null,
    message: message || null,
  });

  if (error) {
    console.error("[enquiry] insert failed:", error.message);
    return NextResponse.json(
      { error: "The enquiry could not be recorded. Please call the salon." },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true, persisted: true });
}
