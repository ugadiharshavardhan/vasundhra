import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { getAdminSession } from "@/lib/adminAuth";
import { SITE_SETTINGS_TAG } from "@/lib/siteSettings";
import {
  DEFAULT_SITE_SETTINGS,
  SITE_SETTINGS_FIELDS,
  whatsappDigits,
  withDefaults,
} from "@/data/siteSettings";
import fs from "node:fs/promises";
import path from "node:path";

const SETTINGS_STORE_FILE = path.join(
  process.cwd(),
  "src",
  "data",
  "site-settings-store.json"
);

async function readSettingsStore() {
  try {
    const raw = await fs.readFile(SETTINGS_STORE_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

async function writeSettingsStore(data) {
  try {
    await fs.writeFile(SETTINGS_STORE_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.warn("[settings-store] write failed:", err);
  }
}

/* The dashboard's Site Settings section: read the one row, save the one
   row. Admin only, and written with the service role key — the table's
   RLS lets the public read it and nobody else write it. */

function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error("Supabase service credentials are not configured.");
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* A link as someone types it — "instagram.com/house" — made into the
   https:// address the footer needs. Returns null for something that is
   not a web address at all. */
function toHttpsUrl(value) {
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const parsed = new URL(withScheme);
    return parsed.hostname.includes(".") ? parsed.toString() : null;
  } catch {
    return null;
  }
}

/* Checks and tidies one save. Returns { values } or { error }. */
function clean(input) {
  const values = {};
  const text = (key, max = 300) => String(input?.[key] ?? "").trim().slice(0, max);

  const phone = text("phone", 40);
  if (phone && !/^[\d\s()+-]{7,40}$/.test(phone)) {
    return { error: "The phone number can only contain digits, spaces, +, - and brackets." };
  }
  values.phone = phone;

  const whatsapp = text("whatsapp", 40);
  if (whatsapp && !whatsappDigits(whatsapp)) {
    return { error: "Enter the WhatsApp number with its country code, e.g. +91 98490 00000." };
  }
  values.whatsapp = whatsapp ? whatsappDigits(whatsapp) : "";

  const email = text("email", 200);
  if (email && !EMAIL.test(email)) {
    return { error: "That email address doesn't look right." };
  }
  values.email = email;

  for (const key of ["instagram_url", "facebook_url", "youtube_url", "pinterest_url"]) {
    const raw = text(key, 500);
    if (!raw) {
      values[key] = "";
      continue;
    }
    const link = toHttpsUrl(raw);
    if (!link) return { error: `The ${key.replace("_url", "")} link isn't a web address.` };
    values[key] = link;
  }

  for (const key of ["family_photo", "veena_photo"]) {
    const src = text(key, 1000);
    if (src && !src.startsWith("/") && !/^https:\/\//i.test(src)) {
      return { error: "A photograph must be uploaded, or be a site path starting with /." };
    }
    values[key] = src;
  }

  const music_url = text("music_url", 1000);
  if (music_url && !music_url.startsWith("/") && !/^https?:\/\//i.test(music_url)) {
    return { error: "Music track must be a valid link (https://...) or site path starting with /." };
  }
  values.music_url = music_url;

  values.family_photo_alt = text("family_photo_alt", 240);
  values.veena_photo_alt = text("veena_photo_alt", 240);

  return { values };
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const db = getSupabaseClient();
    const localStore = await readSettingsStore();
    const { data } = await db
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    const merged = { ...(data || {}), ...localStore };

    /* Blank fields come back blank, so the form shows what is stored; the
       defaults travel alongside for the placeholders. */
    const stored = Object.fromEntries(
      SITE_SETTINGS_FIELDS.map((key) => [key, merged?.[key] ?? ""])
    );
    return NextResponse.json({
      data: stored,
      defaults: DEFAULT_SITE_SETTINGS,
      updated_at: data?.updated_at ?? null,
    });
  } catch (err) {
    console.error("[admin-settings] read failed:", err);
    return NextResponse.json({ error: err.message || "Could not read settings" }, { status: 500 });
  }
}

export async function PUT(request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { values, error: invalid } = clean(body?.settings);
  if (invalid) {
    return NextResponse.json({ error: invalid }, { status: 400 });
  }

  try {
    // 1. Always persist to local settings store first (so music_url works even without DB migration)
    await writeSettingsStore(values);

    const db = getSupabaseClient();
    const row = Object.fromEntries(
      Object.entries(values).map(([key, value]) => [key, value || null])
    );

    let supabaseData = null;
    try {
      const { data, error } = await db
        .from("site_settings")
        .upsert({ id: 1, ...row }, { onConflict: "id" })
        .select()
        .single();
      if (error) throw error;
      supabaseData = data;
    } catch (dbErr) {
      // If music_url column does not exist in Supabase yet, retry without music_url
      if (dbErr?.code === "PGRST204" || dbErr?.code === "42703") {
        const stripped = { ...row };
        delete stripped.music_url;
        const { data: retryData } = await db
          .from("site_settings")
          .upsert({ id: 1, ...stripped }, { onConflict: "id" })
          .select()
          .single();
        supabaseData = retryData;
      } else {
        throw dbErr;
      }
    }

    const mergedData = { ...(supabaseData || {}), ...values };

    // The next visit to any page reads the new row instead of the cache.
    try {
      revalidateTag(SITE_SETTINGS_TAG, { expire: 0 });
    } catch {}

    return NextResponse.json({
      success: true,
      data: Object.fromEntries(SITE_SETTINGS_FIELDS.map((key) => [key, mergedData?.[key] ?? ""])),
      live: withDefaults(mergedData),
      updated_at: supabaseData?.updated_at ?? new Date().toISOString(),
    });
  } catch (err) {
    console.error("[admin-settings] save failed:", err);
    return NextResponse.json({ error: err.message || "Could not save settings" }, { status: 500 });
  }
}
