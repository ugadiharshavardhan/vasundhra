import { contentRoot } from "@/lib/contentRoot";
import { NextResponse } from "next/server";
import { revalidateTag, revalidatePath } from "next/cache";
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
  contentRoot(),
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
  const temporary = `${SETTINGS_STORE_FILE}.${crypto.randomUUID()}.tmp`;
  try {
    await fs.writeFile(temporary, JSON.stringify(data, null, 2), "utf8");
    await fs.rename(temporary, SETTINGS_STORE_FILE);
  } finally {
    await fs.rm(temporary, { force: true });
  }
}

const databaseConfigured = () => Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

function refreshSettings() {
  revalidateTag(SITE_SETTINGS_TAG, { expire: 0 });
  revalidatePath("/", "layout");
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

  const phone = text("phone", 60);
  if (phone && !/^[\d\s()+/,-]{7,60}$/.test(phone)) {
    return { error: "The phone number can only contain digits, spaces, +, -, / and brackets." };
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

  for (const key of ["hero_title", "hero_subtitle", "collections_heading", "heritage_heading", "heritage_description", "craftsmanship_heading"]) {
    values[key] = text(key, key === "heritage_description" ? 1000 : 160);
  }
  for (const key of ["hero_video", "hero_poster", "craftsmanship_video", "craftsmanship_poster", "bridal_video", "bridal_poster", "pret_video", "pret_poster", "occasion_video", "occasion_poster"]) {
    const src = text(key, 1000);
    if (src && (!src.startsWith("/") || src.startsWith("//")) && !/^https:\/\//i.test(src)) {
      return { error: "Use a site media path starting with / or an HTTPS link." };
    }
    values[key] = src;
  }

  return { values };
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const localStore = await readSettingsStore();
    if (!databaseConfigured()) {
      return NextResponse.json({
        data: Object.fromEntries(SITE_SETTINGS_FIELDS.map((key) => [key, localStore[key] ?? ""])),
        defaults: DEFAULT_SITE_SETTINGS, source: "local", updated_at: localStore.updated_at ?? null,
      });
    }
    const db = getSupabaseClient();
    const { data } = await db
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    const merged = { ...localStore, ...(data || {}) };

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
    if (!databaseConfigured()) {
      const updated_at = new Date().toISOString();
      await writeSettingsStore({ ...values, updated_at });
      refreshSettings();
      return NextResponse.json({ success: true, data: values, live: withDefaults(values), updated_at, source: "local" });
    }

    const db = getSupabaseClient();
    const { data: current, error: readError } = await db.from("site_settings").select("*").eq("id", 1).maybeSingle();
    if (readError) throw readError;
    const legacyFields = ["phone", "whatsapp", "email", "instagram_url", "facebook_url", "youtube_url", "pinterest_url", "family_photo", "family_photo_alt", "veena_photo", "veena_photo_alt", "music_url"];
    const supported = new Set(current ? Object.keys(current) : legacyFields);
    const unsupported = Object.keys(values).filter((key) => values[key] && !supported.has(key));
    if (unsupported.length) {
      return NextResponse.json({
        error: "The connected database is missing website content fields: " + unsupported.join(", ") + ". Add these fields before publishing the new content.",
      }, { status: 409 });
    }
    const row = Object.fromEntries(
      Object.entries(values).filter(([key]) => supported.has(key)).map(([key, value]) => [key, value || null])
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
        const { data: retryData, error: retryError } = await db
          .from("site_settings")
          .upsert({ id: 1, ...stripped }, { onConflict: "id" })
          .select()
          .single();
        if (retryError) throw retryError;
        supabaseData = retryData;
      } else {
        throw dbErr;
      }
    }

    await writeSettingsStore({ ...values, updated_at: new Date().toISOString() });
    const mergedData = { ...(supabaseData || {}), ...values };

    // The next visit to any page reads the new row instead of the cache.
    try {
      refreshSettings();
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
