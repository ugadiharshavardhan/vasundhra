import { addLocalRecord } from "@/lib/localRecords";
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getBranches } from "@/lib/branches";

import {
  normaliseIndianMobile,
  validateBooking,
} from "@/data/privateViewing";

/* Where the private viewing form goes.
   ══════════════════════════════════════════════════════════════════════

   Written with the service role key, from the server. The table has row
   level security on and no policies, so this route is the only way a
   booking gets in, and the dashboard is the only way one is read.

   The browser's payload is re-checked with the same rules the form uses
   (src/data/privateViewing.js) and trimmed to the columns that exist.
   There is deliberately no GET: bookings carry names and phone numbers. */

const str = (value, max) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Malformed request." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Malformed request." }, { status: 400 });
  }

  const booking = {
    branch: str(body.branch, 40),
    name: str(body.name, 120),
    phone: str(body.phone, 32),
    email: typeof body.email === "string" ? body.email.trim() : "",
    date: str(body.date, 10),
    time: str(body.time, 20),
    viewingType: str(body.viewingType, 80),
  };

  const branches = await getBranches();
  const errors = validateBooking(booking, new Date(), branches);
  if (Object.keys(errors).length) {
    return NextResponse.json({ errors }, { status: 422 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  const branch = branches.find(({ id }) => id === booking.branch);
  const row = {
    branch_id: branch.id,
    branch_city: branch.city,
    name: booking.name,
    phone: normaliseIndianMobile(booking.phone),
    preferred_date: booking.date,
    preferred_time: booking.time,
    viewing_type: booking.viewingType,
    piece: str(body.piece, 160) || null,
    ...(booking.email ? { guest_email: booking.email } : {}),
    ...(str(body.message, 1000) ? { guest_message: str(body.message, 1000) } : {}),
  };

  if (!url || !key) {
    try {
      const saved = await addLocalRecord("private_viewings", {
        ...row, reference: randomUUID().replaceAll("-", "").slice(0, 8).toUpperCase(),
      });
      return NextResponse.json({ ok: true, booking: saved }, { status: 201 });
    } catch {
      return NextResponse.json({ error: "Your request could not be recorded. Please call the salon." }, { status: 503 });
    }
  }

  const db = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  /* The reference is eight random hex characters, drawn by the database. A
     collision is vanishingly rare, and the unique index turns one into an
     error rather than two guests sharing a reference, so one retry covers it. */
  let result;
  for (let attempt = 0; attempt < 2; attempt++) {
    result = await db
      .from("private_viewings")
      .insert(row)
      .select("reference, branch_city, name, phone, preferred_date, preferred_time, viewing_type")
      .single();
    if (result.error?.code !== "23505") break;
  }

  if (result.error) {
    console.error("[private-viewing] insert failed:", result.error.message);
    return NextResponse.json(
      { error: "Your request could not be recorded. Please call the salon." },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true, booking: result.data }, { status: 201 });
}
