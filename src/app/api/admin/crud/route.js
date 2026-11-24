import { contentRoot } from "@/lib/contentRoot";
import { NextResponse } from "next/server";
import { revalidateTag, revalidatePath } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { getAdminSession } from "@/lib/adminAuth";
import { BRANCHES } from "@/data/branches";
import { ACHIEVEMENTS } from "@/data/achievements";
import { SCHEMES } from "@/data/schemes";
import { ACHIEVEMENTS_TAG } from "@/lib/achievements";
import { BRANCHES_TAG } from "@/lib/branches";
import { FOUNDERS_TAG } from "@/lib/founders";
import { JEWELLERY_TAG } from "@/lib/jewellery";
import { NEWS_TAG, RETIRED_DEMO_SLUGS } from "@/lib/news";
import { SCHEMES_TAG } from "@/lib/schemes";
import { FOUNDERS } from "@/data/house";
import { NEWS_ENTRIES } from "@/data/news";
import { randomUUID } from "node:crypto";
import { hasAdminDatabase, catalogueRecords, readLocalRecords, updateLocalRecords } from "@/lib/localRecords";
import fs from "node:fs/promises";
import path from "node:path";

const ALLOWED_TABLES = [
  "jewellery_items",
  "wedding_jewellery_items",
  "news",
  "founders",
  "branches",
  "achievements",
  "schemes",
  "item_enquiries",
  "private_viewings",
];

/* Tables that are worked as a queue — newest first, filtered by `status`. */
const LEAD_TABLES = ["item_enquiries", "private_viewings"];

/* Tables whose rows are written by customers, and the columns the admin may
   still change on them. The admin works an enquiry — moves its status from
   new to contacted to closed — but does not rewrite what the customer said. */
const CUSTOMER_SUBMITTED = {
  item_enquiries: ["status"],
  private_viewings: ["status"],
};

/* The cache tag each table's public read carries. The site caches those
   reads for up to an hour, so every save expires its table's tag and the
   next visit reads the new row — a replaced photograph shows at once, not
   an hour later. Enquiries and bookings are never shown publicly. */
const PUBLIC_TAGS = {
  jewellery_items: JEWELLERY_TAG,
  wedding_jewellery_items: JEWELLERY_TAG,
  news: NEWS_TAG,
  founders: FOUNDERS_TAG,
  branches: BRANCHES_TAG,
  achievements: ACHIEVEMENTS_TAG,
  schemes: SCHEMES_TAG,
};

function refreshPublicSite(table) {
  const tag = PUBLIC_TAGS[table];
  if (tag) {
    try {
      revalidateTag(tag, { expire: 0 });
    } catch {}
  }
  try {
    revalidatePath("/api/plates");
    revalidatePath("/api/jewellery/search");
    revalidatePath("/jewellery");
    revalidatePath("/jewellery/[slug]", "page");
    revalidatePath("/gallery");
    revalidatePath("/private-viewing");
    revalidatePath("/our-story");
    revalidatePath("/news");
    revalidatePath("/news/[slug]", "page");
    revalidatePath("/schemes");
    revalidatePath("/");
  } catch {}
}

const BRANCHES_STORE_FILE = path.join(
  contentRoot(),
  "src",
  "data",
  "branches-store.json"
);

const ACHIEVEMENTS_STORE_FILE = path.join(
  contentRoot(),
  "src",
  "data",
  "achievements-store.json"
);

const SCHEMES_STORE_FILE = path.join(
  contentRoot(),
  "src",
  "data",
  "schemes-store.json"
);

const FOUNDERS_STORE_FILE = path.join(
  contentRoot(),
  "src",
  "data",
  "founders-store.json"
);

const NEWS_STORE_FILE = path.join(
  contentRoot(),
  "src",
  "data",
  "news-store.json"
);

function isMissingColumnError(err) {
  return err?.code === "PGRST204" || err?.code === "42703";
}

async function readFoundersStore() {
  try {
    const raw = await fs.readFile(FOUNDERS_STORE_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // ignore read error
  }

  return FOUNDERS.map((f, i) => ({
    id: `founder-${i + 1}`,
    name: f.name,
    rank: f.rank || "Executive Director",
    role: f.role,
    body: f.body,
    image: f.image || "",
    alt: f.alt || `${f.name}, ${f.role}`,
    is_active: true,
    sort_order: i + 1,
    created_at: new Date().toISOString(),
  }));
}

async function writeFoundersStore(data) {
  await fs.writeFile(FOUNDERS_STORE_FILE, JSON.stringify(data, null, 2), "utf-8");
}

async function readNewsStore() {
  try {
    const raw = await fs.readFile(NEWS_STORE_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // ignore read error
  }

  return NEWS_ENTRIES.map((n, i) => ({
    id: n.id || `news-${i + 1}`,
    slug: n.slug,
    title: n.title,
    category: n.category,
    date: n.date,
    summary: n.summary,
    body: n.body,
    image: n.image,
    location: n.location || "Jubilee Hills Salon, Hyderabad",
    address: n.address || "",
    start_date: n.start_date || n.date,
    end_date: n.end_date || n.date,
    published: n.published !== false,
    sort_order: n.sortOrder ?? i + 1,
    created_at: new Date().toISOString(),
  }));
}

async function writeNewsStore(data) {
  await fs.writeFile(NEWS_STORE_FILE, JSON.stringify(data, null, 2), "utf-8");
}

function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    const error = new Error("Supabase credentials not configured in environment.");
    error.code = "SUPABASE_NOT_CONFIGURED";
    throw error;
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/* True only when the table itself is not there: PostgREST's PGRST205, or
   Postgres's 42P01. Any other error is a real table refusing a real write —
   a missing column, a null in a required field — and has to reach the
   dashboard. Treating those as "missing" wrote the save to a local file the
   site never reads and reported success. */
function isMissingTable(err) {
  return err?.code === "PGRST205" || err?.code === "42P01";
}

function isBranchesMissingError(table, err) {
  return table === "branches" && (isMissingTable(err) || err?.code === "SUPABASE_NOT_CONFIGURED");
}

async function readBranchesStore() {
  try {
    const raw = await fs.readFile(BRANCHES_STORE_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch (err) {
    // ignore read error and fall back to BRANCHES
  }

  return BRANCHES.map((b, i) => ({
    id: b.id || b.city.toLowerCase(),
    city: b.city,
    name: b.name || `Vasundhara ${b.city} Salon`,
    kind: b.kind || "Store",
    address: (b.lines || []).join("\n"),
    phone: b.phone || "+91 98490 00000",
    email: b.email || `${b.city.toLowerCase()}@vasundharadiamondroof.com`,
    timings: b.timings || b.hours || "10:30 AM to 8:30 PM (Mon to Sun)",
    hours: b.hours || b.timings || "10:30 AM to 8:30 PM (Mon to Sun)",
    image: b.image || `/branches/${b.city.toLowerCase()}.jpg`,
    alt: b.alt || `The Vasundhara salon in ${b.city}`,
    is_active: true,
    sort_order: i + 1,
  }));
}

/* A failed write throws, so the dashboard is told the save did not happen
   rather than shown "Record updated" over an unchanged record. */
async function writeBranchesStore(data) {
  await fs.writeFile(BRANCHES_STORE_FILE, JSON.stringify(data, null, 2), "utf-8");
}

function isAchievementsMissingError(table, err) {
  return table === "achievements" && isMissingTable(err);
}

async function readAchievementsStore() {
  try {
    const raw = await fs.readFile(ACHIEVEMENTS_STORE_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (err) {
    // ignore read error and fall back to ACHIEVEMENTS
  }

  return ACHIEVEMENTS.map((a, i) => ({
    id: a.id || `ach-${i + 1}`,
    title: a.title,
    subtitle: a.subtitle,
    highlight: a.highlight,
    description: a.description,
    image: a.image,
    sort_order: a.sort_order ?? i + 1,
    is_active: a.is_active !== undefined ? a.is_active : true,
    created_at: new Date().toISOString(),
  }));
}

async function writeAchievementsStore(data) {
  await fs.writeFile(ACHIEVEMENTS_STORE_FILE, JSON.stringify(data, null, 2), "utf-8");
}

function isSchemesMissingError(table, err) {
  return table === "schemes" && isMissingTable(err);
}

async function readSchemesStore() {
  try {
    const raw = await fs.readFile(SCHEMES_STORE_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (err) {
    // ignore read error and fall back to SCHEMES
  }

  return SCHEMES.map((s, i) => ({
    id: s.id || `scheme-${i + 1}`,
    title: s.title,
    slug: s.slug,
    tagline: s.tagline || "",
    badge: s.badge || "",
    description: s.description,
    duration_months: s.duration_months ?? 11,
    monthly_amount: s.monthly_amount,
    bonus_benefit: s.bonus_benefit,
    features: s.features || [],
    terms_summary: s.terms_summary || "",
    image: s.image || "",
    enquiry_button_label: s.enquiry_button_label || "Enquire / Join Plan",
    sort_order: s.sort_order ?? i + 1,
    is_active: s.is_active !== undefined ? s.is_active : true,
    created_at: new Date().toISOString(),
  }));
}

async function writeSchemesStore(data) {
  await fs.writeFile(SCHEMES_STORE_FILE, JSON.stringify(data, null, 2), "utf-8");
}

async function localDefaults(table) {
  const readers = {
    founders: readFoundersStore,
    news: readNewsStore,
    branches: readBranchesStore,
    achievements: readAchievementsStore,
    schemes: readSchemesStore,
  };
  if (readers[table]) return readers[table]();
  return ["jewellery_items", "wedding_jewellery_items"].includes(table) ? catalogueRecords(table) : [];
}

function filterLocalRecords(records, { search, category, status, table }) {
  return records.filter((record) => {
    if (category && category !== "all" && record.category !== category) return false;
    if (status && status !== "all") {
      if (LEAD_TABLES.includes(table) && record.status !== status) return false;
      if (table === "news" && Boolean(record.published) !== (status === "published")) return false;
      if (!LEAD_TABLES.includes(table) && table !== "news" &&
          (record.is_active !== false) !== ["active", "appear"].includes(status)) return false;
    }
    return !search || Object.values(record).some((value) =>
      String(value ?? "").toLowerCase().includes(search.toLowerCase())
    );
  }).sort((a, b) => LEAD_TABLES.includes(table)
    ? String(b.created_at).localeCompare(String(a.created_at))
    : table === "news" ? String(b.date).localeCompare(String(a.date))
    : (a.sort_order ?? 0) - (b.sort_order ?? 0));
}

// ── GET: Read records with search, filter, and pagination ──────────────
export async function GET(request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const table = searchParams.get("table");

  if (!table || !ALLOWED_TABLES.includes(table)) {
    return NextResponse.json(
      { error: `Invalid table: ${table}. Must be one of ${ALLOWED_TABLES.join(", ")}` },
      { status: 400 }
    );
  }

  const search = searchParams.get("search")?.trim();
  const category = searchParams.get("category");
  const status = searchParams.get("status");
  const limit = Math.min(150, Math.max(1, parseInt(searchParams.get("limit") || "100", 10) || 100));
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  try {
    if (!hasAdminDatabase()) {
      const records = await readLocalRecords(table, await localDefaults(table));
      const visibleRecords = table === "news" ? records.filter((record) => !RETIRED_DEMO_SLUGS.has(record.slug)) : records;
      const filtered = filterLocalRecords(visibleRecords, { search, category, status, table });
      return NextResponse.json({ data: filtered.slice(from, to + 1), count: filtered.length, page, limit, source: "local" });
    }
    const db = getSupabaseClient();
    let query = db.from(table).select("*", { count: "exact" });

    // Apply table-specific sort orders
    if (LEAD_TABLES.includes(table)) {
      query = query.order("created_at", { ascending: false });
    } else if (table === "news") {
      query = query.order("date", { ascending: false });
    } else {
      query = query.order("sort_order", { ascending: true });
    }

    // Category filter
    if (category && category !== "all") {
      query = query.eq("category", category);
    }

    // Status filter
    if (status && status !== "all") {
      if (LEAD_TABLES.includes(table)) {
        query = query.eq("status", status);
      } else if (table === "news") {
        query = query.eq("published", status === "published");
      } else if (table === "jewellery_items" || table === "wedding_jewellery_items" || table === "branches" || table === "achievements" || table === "schemes") {
        query = query.eq("is_active", status === "active");
      }
    }

    // Search query
    if (search) {
      if (table === "jewellery_items" || table === "wedding_jewellery_items") {
        query = query.or(`title.ilike.%${search}%,code.ilike.%${search}%,metal_type.ilike.%${search}%,stones.ilike.%${search}%`);
      } else if (table === "news") {
        query = query.or(`title.ilike.%${search}%,slug.ilike.%${search}%,summary.ilike.%${search}%`);
      } else if (table === "founders") {
        query = query.or(`name.ilike.%${search}%,role.ilike.%${search}%,rank.ilike.%${search}%`);
      } else if (table === "branches") {
        query = query.or(`city.ilike.%${search}%,name.ilike.%${search}%,address.ilike.%${search}%,phone.ilike.%${search}%`);
      } else if (table === "achievements") {
        query = query.or(`title.ilike.%${search}%,subtitle.ilike.%${search}%,highlight.ilike.%${search}%,description.ilike.%${search}%`);
      } else if (table === "schemes") {
        query = query.or(`title.ilike.%${search}%,tagline.ilike.%${search}%,badge.ilike.%${search}%,bonus_benefit.ilike.%${search}%,description.ilike.%${search}%`);
      } else if (table === "item_enquiries") {
        query = query.or(`name.ilike.%${search}%,item_code.ilike.%${search}%,phone.ilike.%${search}%,email.ilike.%${search}%`);
      } else if (table === "private_viewings") {
        query = query.or(`name.ilike.%${search}%,phone.ilike.%${search}%,reference.ilike.%${search}%,branch_city.ilike.%${search}%,viewing_type.ilike.%${search}%`);
      }
    }

    query = query.range(from, to);

    let { data, count, error } = await query;

    if (error) {
      if (table === "founders" && (isMissingTable(error) || isMissingColumnError(error))) {
        data = await readFoundersStore();
        count = data.length;
      } else if (table === "news" && (isMissingTable(error) || isMissingColumnError(error))) {
        data = await readNewsStore();
        count = data.length;
      } else {
        throw error;
      }
    }

    let resultData = data || [];
    let resultCount = count || resultData.length;

    if (table === "founders") {
      const foundersStore = await readFoundersStore();
      const storeMap = new Map(foundersStore.map((f) => [String(f.id).toLowerCase(), f.is_active]));
      const nameMap = new Map(foundersStore.map((f) => [String(f.name).toLowerCase(), f.is_active]));
      resultData = resultData.map((row) => ({
        ...row,
        is_active:
          row.is_active !== undefined
            ? row.is_active
            : (storeMap.get(String(row.id).toLowerCase()) ?? nameMap.get(String(row.name).toLowerCase()) ?? true),
      }));
      if (status && status !== "all") {
        const wantActive = status === "active" || status === "appear";
        resultData = resultData.filter((f) => (f.is_active !== false) === wantActive);
        resultCount = resultData.length;
      }
    }

    if (table === "news") {
      const newsStore = await readNewsStore();
      const storeMap = new Map(newsStore.map((n) => [String(n.id).toLowerCase(), n]));
      const slugMap = new Map(newsStore.map((n) => [String(n.slug).toLowerCase(), n]));
      resultData = resultData.map((row, i) => {
        const fallback =
          storeMap.get(String(row.id).toLowerCase()) ||
          slugMap.get(String(row.slug).toLowerCase()) ||
          NEWS_ENTRIES[i % NEWS_ENTRIES.length] ||
          {};
        return {
          ...row,
          location: row.location ?? fallback.location ?? "Jubilee Hills Salon, Hyderabad",
          address: row.address ?? fallback.address ?? "",
          start_date: row.start_date ?? fallback.start_date ?? row.date,
          end_date: row.end_date ?? fallback.end_date ?? row.date,
        };
      });
    }

    return NextResponse.json({
      data: resultData,
      source: "database",
      count: resultCount,
      page,
      limit,
    });
  } catch (err) {
    if (isBranchesMissingError(table, err)) {
      let list = await readBranchesStore();

      if (status && status !== "all") {
        const isActive = status === "active";
        list = list.filter((b) => b.is_active === isActive);
      }

      if (search) {
        const q = search.toLowerCase();
        list = list.filter(
          (b) =>
            (b.city && b.city.toLowerCase().includes(q)) ||
            (b.name && b.name.toLowerCase().includes(q)) ||
            (b.address && b.address.toLowerCase().includes(q)) ||
            (b.phone && b.phone.toLowerCase().includes(q))
        );
      }

      list.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
      const total = list.length;
      const paginated = list.slice(from, to + 1);

      return NextResponse.json({
        data: paginated,
        count: total,
        page,
        limit,
      });
    }

    if (isAchievementsMissingError(table, err)) {
      let list = await readAchievementsStore();

      if (status && status !== "all") {
        const isActive = status === "active";
        list = list.filter((a) => a.is_active === isActive);
      }

      if (search) {
        const q = search.toLowerCase();
        list = list.filter(
          (a) =>
            (a.title && a.title.toLowerCase().includes(q)) ||
            (a.subtitle && a.subtitle.toLowerCase().includes(q)) ||
            (a.highlight && a.highlight.toLowerCase().includes(q)) ||
            (a.description && a.description.toLowerCase().includes(q))
        );
      }

      list.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
      const total = list.length;
      const paginated = list.slice(from, to + 1);

      return NextResponse.json({
        data: paginated,
        count: total,
        page,
        limit,
      });
    }

    if (isSchemesMissingError(table, err)) {
      let list = await readSchemesStore();

      if (status && status !== "all") {
        const isActive = status === "active";
        list = list.filter((s) => s.is_active === isActive);
      }

      if (search) {
        const q = search.toLowerCase();
        list = list.filter(
          (s) =>
            (s.title && s.title.toLowerCase().includes(q)) ||
            (s.tagline && s.tagline.toLowerCase().includes(q)) ||
            (s.badge && s.badge.toLowerCase().includes(q)) ||
            (s.bonus_benefit && s.bonus_benefit.toLowerCase().includes(q)) ||
            (s.description && s.description.toLowerCase().includes(q))
        );
      }

      list.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
      const total = list.length;
      const paginated = list.slice(from, to + 1);

      return NextResponse.json({
        data: paginated,
        count: total,
        page,
        limit,
      });
    }

    if (table === "founders" && (isMissingTable(err) || isMissingColumnError(err) || err?.code === "SUPABASE_NOT_CONFIGURED")) {
      let list = await readFoundersStore();
      if (status && status !== "all") {
        const wantActive = status === "active" || status === "appear";
        list = list.filter((f) => (f.is_active !== false) === wantActive);
      }
      if (search) {
        const q = search.toLowerCase();
        list = list.filter(
          (f) =>
            (f.name && f.name.toLowerCase().includes(q)) ||
            (f.role && f.role.toLowerCase().includes(q)) ||
            (f.rank && f.rank.toLowerCase().includes(q))
        );
      }
      list.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
      return NextResponse.json({
        data: list.slice(from, to + 1),
        count: list.length,
        page,
        limit,
      });
    }

    if (table === "news" && (isMissingTable(err) || isMissingColumnError(err))) {
      let list = await readNewsStore();
      if (status && status !== "all") {
        list = list.filter((n) => n.published === (status === "published"));
      }
      if (search) {
        const q = search.toLowerCase();
        list = list.filter(
          (n) =>
            (n.title && n.title.toLowerCase().includes(q)) ||
            (n.summary && n.summary.toLowerCase().includes(q))
        );
      }
      list.sort((a, b) => String(b.date).localeCompare(String(a.date)));
      return NextResponse.json({
        data: list.slice(from, to + 1),
        count: list.length,
        page,
        limit,
      });
    }

    console.error(`[admin-crud] Error reading from ${table}:`, err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// ── POST: Insert a new record ──────────────────────────────────────────
export async function POST(request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { table, record } = body;

    if (!table || !ALLOWED_TABLES.includes(table)) {
      return NextResponse.json({ error: "Invalid table specified" }, { status: 400 });
    }

    if (!record || typeof record !== "object") {
      return NextResponse.json({ error: "Invalid record data" }, { status: 400 });
    }

    // Clean up empty strings or cast numbers where appropriate
    const payload = { ...record };
    delete payload.id; // allow DB to gen_random_uuid() or fallback store to generate
    delete payload.created_at;
    delete payload.updated_at;

    if (payload.gross_weight_g !== undefined && payload.gross_weight_g !== "") {
      payload.gross_weight_g = parseFloat(payload.gross_weight_g) || null;
    }
    if (payload.net_weight_g !== undefined && payload.net_weight_g !== "") {
      payload.net_weight_g = parseFloat(payload.net_weight_g) || null;
    }
    if (payload.price_inr !== undefined && payload.price_inr !== "") {
      payload.price_inr = parseFloat(payload.price_inr) || null;
    }
    if (payload.sort_order !== undefined) {
      payload.sort_order = parseInt(payload.sort_order, 10) || 0;
    }
    if (payload.duration_months !== undefined) {
      payload.duration_months = parseInt(payload.duration_months, 10) || 11;
    }

    if (!hasAdminDatabase()) {
      const data = await updateLocalRecords(table, await localDefaults(table), (records) => {
        if (payload.code && records.some((row) => row.code === payload.code)) {
          throw new Error("A jewellery record with this code already exists.");
        }
        const row = {
          ...payload, id: randomUUID(), created_at: new Date().toISOString(),
          is_active: payload.is_active ?? true,
          ...(table === "news" ? { published: payload.published ?? false } : {}),
        };
        records.push(row);
        return row;
      });
      refreshPublicSite(table);
      return NextResponse.json({ success: true, data, source: "local" });
    }

    let db;
    try {
      db = getSupabaseClient();
      const { data, error } = await db.from(table).insert(payload).select().single();
      if (error) throw error;
      refreshPublicSite(table);
      return NextResponse.json({ success: true, data });
    } catch (insertErr) {
      if (isBranchesMissingError(table, insertErr)) {
        const list = await readBranchesStore();
        const genId =
          (payload.city || "branch")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "") || `branch-${Date.now()}`;

        const newRecord = {
          id: genId,
          ...payload,
          sort_order: payload.sort_order ?? list.length + 1,
          is_active: payload.is_active !== undefined ? payload.is_active : true,
          created_at: new Date().toISOString(),
        };

        list.push(newRecord);
        await writeBranchesStore(list);
        refreshPublicSite(table);
        return NextResponse.json({ success: true, data: newRecord });
      }

      if (isAchievementsMissingError(table, insertErr)) {
        const list = await readAchievementsStore();
        const genId = `ach-${Date.now()}`;

        const newRecord = {
          id: genId,
          ...payload,
          sort_order: payload.sort_order ?? list.length + 1,
          is_active: payload.is_active !== undefined ? payload.is_active : true,
          created_at: new Date().toISOString(),
        };

        list.push(newRecord);
        await writeAchievementsStore(list);
        refreshPublicSite(table);
        return NextResponse.json({ success: true, data: newRecord });
      }

      if (isSchemesMissingError(table, insertErr)) {
        const list = await readSchemesStore();
        const genSlug =
          (payload.slug || payload.title || "scheme")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "") || `scheme-${Date.now()}`;
        const genId = payload.id || `scheme-${Date.now()}`;

        const newRecord = {
          id: genId,
          slug: genSlug,
          ...payload,
          sort_order: payload.sort_order ?? list.length + 1,
          is_active: payload.is_active !== undefined ? payload.is_active : true,
          created_at: new Date().toISOString(),
        };

        list.push(newRecord);
        await writeSchemesStore(list);
        refreshPublicSite(table);
        return NextResponse.json({ success: true, data: newRecord });
      }

      if (table === "founders") {
        const list = await readFoundersStore();
        const genId = `founder-${Date.now()}`;
        const newRecord = {
          id: genId,
          ...payload,
          sort_order: payload.sort_order ?? list.length + 1,
          is_active: payload.is_active !== undefined ? payload.is_active : true,
          created_at: new Date().toISOString(),
        };
        list.push(newRecord);
        await writeFoundersStore(list);

        if (isMissingColumnError(insertErr)) {
          const stripped = { ...payload };
          delete stripped.is_active;
          const { data: sData } = await db.from(table).insert(stripped).select().single();
          if (sData) newRecord.id = sData.id;
        }
        refreshPublicSite(table);
        return NextResponse.json({ success: true, data: newRecord });
      }

      if (table === "news") {
        const list = await readNewsStore();
        const genId = `news-${Date.now()}`;
        const newRecord = {
          id: genId,
          ...payload,
          location: payload.location || "Jubilee Hills Salon, Hyderabad",
          address: payload.address || "",
          start_date: payload.start_date || payload.date,
          end_date: payload.end_date || payload.date,
          published: payload.published !== false,
          sort_order: payload.sort_order ?? list.length + 1,
          created_at: new Date().toISOString(),
        };
        list.push(newRecord);
        await writeNewsStore(list);

        if (isMissingColumnError(insertErr)) {
          const stripped = { ...payload };
          delete stripped.location;
          delete stripped.address;
          delete stripped.start_date;
          delete stripped.end_date;
          const { data: sData } = await db.from(table).insert(stripped).select().single();
          if (sData) newRecord.id = sData.id;
        }
        refreshPublicSite(table);
        return NextResponse.json({ success: true, data: newRecord });
      }
      throw insertErr;
    }
  } catch (err) {
    console.error("[admin-crud] Insert error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// ── PUT: Update an existing record ─────────────────────────────────────
export async function PUT(request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { table, id, updates } = body;

    if (!table || !ALLOWED_TABLES.includes(table)) {
      return NextResponse.json({ error: "Invalid table specified" }, { status: 400 });
    }

    if (!id) {
      return NextResponse.json({ error: "Missing record ID" }, { status: 400 });
    }

    const payload = { ...updates };
    delete payload.id;
    delete payload.created_at;
    delete payload.updated_at;

    /* Refused rather than quietly dropped, so a form that tries it is told
       why nothing changed. */
    const editable = CUSTOMER_SUBMITTED[table];
    if (editable) {
      const blocked = Object.keys(payload).filter((key) => !editable.includes(key));
      if (blocked.length) {
        return NextResponse.json(
          { error: "This record was submitted by a customer and can't be edited. Only its status can change." },
          { status: 403 }
        );
      }
    }

    if (editable && payload.status !== undefined) {
      const statuses = table === "private_viewings" ? ["new", "confirmed", "completed", "cancelled"] : ["new", "contacted", "closed"];
      if (!statuses.includes(payload.status)) return NextResponse.json({ error: "Invalid request status" }, { status: 400 });
    }

    if (payload.gross_weight_g !== undefined) {
      payload.gross_weight_g = payload.gross_weight_g === "" ? null : parseFloat(payload.gross_weight_g);
    }
    if (payload.net_weight_g !== undefined) {
      payload.net_weight_g = payload.net_weight_g === "" ? null : parseFloat(payload.net_weight_g);
    }
    if (payload.price_inr !== undefined) {
      payload.price_inr = payload.price_inr === "" ? null : parseFloat(payload.price_inr);
    }
    if (payload.sort_order !== undefined) {
      payload.sort_order = parseInt(payload.sort_order, 10) || 0;
    }
    if (payload.duration_months !== undefined) {
      payload.duration_months = parseInt(payload.duration_months, 10) || 11;
    }

    if (!hasAdminDatabase()) {
      const data = await updateLocalRecords(table, await localDefaults(table), (records) => {
        const index = records.findIndex((row) => String(row.id) === String(id));
        if (index < 0) throw new Error("This record no longer exists. Refresh the list.");
        if (payload.code && records.some((row, i) => i !== index && row.code === payload.code)) {
          throw new Error("A jewellery record with this code already exists.");
        }
        records[index] = { ...records[index], ...payload, updated_at: new Date().toISOString() };
        return records[index];
      });
      refreshPublicSite(table);
      return NextResponse.json({ success: true, data, source: "local" });
    }

    let db;
    try {
      db = getSupabaseClient();
      const { data, error } = await db
        .from(table)
        .update(payload)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;

      if (table === "schemes") {
        try {
          const list = await readSchemesStore();
          const strId = String(id).toLowerCase();
          const idx = list.findIndex(
            (s) => String(s.id || "").toLowerCase() === strId || String(s.slug || "").toLowerCase() === strId
          );
          if (idx !== -1) {
            list[idx] = { ...list[idx], ...payload, updated_at: new Date().toISOString() };
          } else {
            list.push({ id, ...payload, updated_at: new Date().toISOString() });
          }
          await writeSchemesStore(list);
        } catch {}
      } else if (table === "founders") {
        try {
          const list = await readFoundersStore();
          const strId = String(id).toLowerCase();
          const strName = String(payload.name || data?.name || "").toLowerCase();
          const idx = list.findIndex(
            (f) => String(f.id || "").toLowerCase() === strId || (strName && String(f.name || "").toLowerCase() === strName)
          );
          if (idx !== -1) {
            list[idx] = { ...list[idx], ...payload, updated_at: new Date().toISOString() };
          } else {
            list.push({ id, ...payload, updated_at: new Date().toISOString() });
          }
          await writeFoundersStore(list);
        } catch {}
      } else if (table === "news") {
        try {
          const list = await readNewsStore();
          const strId = String(id).toLowerCase();
          const strSlug = String(payload.slug || data?.slug || "").toLowerCase();
          const idx = list.findIndex(
            (n) => String(n.id || "").toLowerCase() === strId || (strSlug && String(n.slug || "").toLowerCase() === strSlug)
          );
          if (idx !== -1) {
            list[idx] = { ...list[idx], ...payload, updated_at: new Date().toISOString() };
          } else {
            list.push({ id, ...payload, updated_at: new Date().toISOString() });
          }
          await writeNewsStore(list);
        } catch {}
      }

      refreshPublicSite(table);
      return NextResponse.json({ success: true, data });
    } catch (updateErr) {
      if (isBranchesMissingError(table, updateErr)) {
        const list = await readBranchesStore();
        const strId = String(id).toLowerCase();
        const idx = list.findIndex(
          (b) =>
            String(b.id || "").toLowerCase() === strId ||
            String(b.city || "").toLowerCase() === strId
        );

        let updatedRecord;
        if (idx !== -1) {
          list[idx] = {
            ...list[idx],
            ...payload,
            updated_at: new Date().toISOString(),
          };
          updatedRecord = list[idx];
        } else {
          updatedRecord = {
            id,
            ...payload,
            updated_at: new Date().toISOString(),
          };
          list.push(updatedRecord);
        }

        await writeBranchesStore(list);
        refreshPublicSite(table);
        return NextResponse.json({ success: true, data: updatedRecord });
      }

      if (isAchievementsMissingError(table, updateErr)) {
        const list = await readAchievementsStore();
        const strId = String(id).toLowerCase();
        const idx = list.findIndex(
          (a) => String(a.id || "").toLowerCase() === strId
        );

        let updatedRecord;
        if (idx !== -1) {
          list[idx] = {
            ...list[idx],
            ...payload,
            updated_at: new Date().toISOString(),
          };
          updatedRecord = list[idx];
        } else {
          updatedRecord = {
            id,
            ...payload,
            updated_at: new Date().toISOString(),
          };
          list.push(updatedRecord);
        }

        await writeAchievementsStore(list);
        refreshPublicSite(table);
        return NextResponse.json({ success: true, data: updatedRecord });
      }

      if (isSchemesMissingError(table, updateErr)) {
        const list = await readSchemesStore();
        const strId = String(id).toLowerCase();
        const idx = list.findIndex(
          (s) => String(s.id || "").toLowerCase() === strId || String(s.slug || "").toLowerCase() === strId
        );

        let updatedRecord;
        if (idx !== -1) {
          list[idx] = {
            ...list[idx],
            ...payload,
            updated_at: new Date().toISOString(),
          };
          updatedRecord = list[idx];
        } else {
          updatedRecord = {
            id,
            ...payload,
            updated_at: new Date().toISOString(),
          };
          list.push(updatedRecord);
        }

        await writeSchemesStore(list);
        refreshPublicSite(table);
        return NextResponse.json({ success: true, data: updatedRecord });
      }

      if (table === "founders") {
        const list = await readFoundersStore();
        const strId = String(id).toLowerCase();
        const strName = String(payload.name || "").toLowerCase();
        const idx = list.findIndex(
          (f) => String(f.id || "").toLowerCase() === strId || (strName && String(f.name || "").toLowerCase() === strName)
        );

        let updatedRecord;
        if (idx !== -1) {
          list[idx] = { ...list[idx], ...payload, updated_at: new Date().toISOString() };
          updatedRecord = list[idx];
        } else {
          updatedRecord = { id, ...payload, updated_at: new Date().toISOString() };
          list.push(updatedRecord);
        }
        await writeFoundersStore(list);

        if (isMissingColumnError(updateErr)) {
          const stripped = { ...payload };
          delete stripped.is_active;
          if (Object.keys(stripped).length > 0) {
            await db.from(table).update(stripped).eq("id", id);
          }
        }
        refreshPublicSite(table);
        return NextResponse.json({ success: true, data: updatedRecord });
      }

      if (table === "news") {
        const list = await readNewsStore();
        const strId = String(id).toLowerCase();
        const strSlug = String(payload.slug || "").toLowerCase();
        const idx = list.findIndex(
          (n) => String(n.id || "").toLowerCase() === strId || (strSlug && String(n.slug || "").toLowerCase() === strSlug)
        );

        let updatedRecord;
        if (idx !== -1) {
          list[idx] = { ...list[idx], ...payload, updated_at: new Date().toISOString() };
          updatedRecord = list[idx];
        } else {
          updatedRecord = { id, ...payload, updated_at: new Date().toISOString() };
          list.push(updatedRecord);
        }
        await writeNewsStore(list);

        if (isMissingColumnError(updateErr)) {
          const stripped = { ...payload };
          delete stripped.location;
          delete stripped.address;
          delete stripped.start_date;
          delete stripped.end_date;
          if (Object.keys(stripped).length > 0) {
            await db.from(table).update(stripped).eq("id", id);
          }
        }
        refreshPublicSite(table);
        return NextResponse.json({ success: true, data: updatedRecord });
      }
      throw updateErr;
    }
  } catch (err) {
    console.error("[admin-crud] Update error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// ── DELETE: Remove a record ───────────────────────────────────────────
export async function DELETE(request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    let table = searchParams.get("table");
    let id = searchParams.get("id");

    if (!id || !table) {
      try {
        const body = await request.json();
        table = table || body.table;
        id = id || body.id;
      } catch {
        // query param fallback
      }
    }

    if (!table || !ALLOWED_TABLES.includes(table)) {
      return NextResponse.json({ error: "Invalid table specified" }, { status: 400 });
    }

    if (!id) {
      return NextResponse.json({ error: "Missing record ID" }, { status: 400 });
    }

    let db;
    if (!hasAdminDatabase()) {
      await updateLocalRecords(table, await localDefaults(table), (records) => {
        const index = records.findIndex((row) => String(row.id) === String(id));
        if (index < 0) throw new Error("This record no longer exists. Refresh the list.");
        records.splice(index, 1);
      });
      refreshPublicSite(table);
      return NextResponse.json({ success: true, source: "local" });
    }

    try {
      db = getSupabaseClient();
      const { error } = await db.from(table).delete().eq("id", id);
      if (error) throw error;
      refreshPublicSite(table);
      return NextResponse.json({ success: true, id });
    } catch (deleteErr) {
      if (isBranchesMissingError(table, deleteErr)) {
        let list = await readBranchesStore();
        const strId = String(id).toLowerCase();
        list = list.filter(
          (b) =>
            String(b.id || "").toLowerCase() !== strId &&
            String(b.city || "").toLowerCase() !== strId
        );
        await writeBranchesStore(list);
        refreshPublicSite(table);
        return NextResponse.json({ success: true, id });
      }

      if (isAchievementsMissingError(table, deleteErr)) {
        let list = await readAchievementsStore();
        const strId = String(id).toLowerCase();
        list = list.filter((a) => String(a.id || "").toLowerCase() !== strId);
        await writeAchievementsStore(list);
        refreshPublicSite(table);
        return NextResponse.json({ success: true, id });
      }

      if (isSchemesMissingError(table, deleteErr)) {
        let list = await readSchemesStore();
        const strId = String(id).toLowerCase();
        list = list.filter((s) => String(s.id || "").toLowerCase() !== strId && String(s.slug || "").toLowerCase() !== strId);
        await writeSchemesStore(list);
        refreshPublicSite(table);
        return NextResponse.json({ success: true, id });
      }
      throw deleteErr;
    }
  } catch (err) {
    console.error("[admin-crud] Delete error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
