import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FOUNDERS } from "../src/data/house.js";
import { NEWS_ENTRIES } from "../src/data/news.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function loadEnv() {
  for (const name of [".env.local", ".env"]) {
    let raw;
    try {
      raw = readFileSync(path.join(ROOT, name), "utf8");
    } catch {
      continue;
    }
    for (const line of raw.split(/\r?\n/)) {
      const match = /^\s*([A-Z0-9_]+)\s*=\s*(.*)$/.exec(line);
      if (!match) continue;
      const value = match[2].trim().replace(/^["']|["']$/g, "");
      if (!(match[1] in process.env)) process.env[match[1]] = value;
    }
  }
}

loadEnv();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const dbUrl = process.env.SUPABASE_DB_URL;

async function seedDirectPg() {
  const { default: pg } = await import("pg");
  const client = new pg.Client({ connectionString: dbUrl });
  await client.connect();
  console.log("[seed] Connected to PostgreSQL via SUPABASE_DB_URL");

  const migration = readFileSync(
    path.join(ROOT, "supabase/migrations/0003_founders_and_news.sql"),
    "utf8"
  );
  await client.query(migration);
  console.log("[seed] Applied 0003_founders_and_news.sql successfully");
  await client.end();
}

async function seedPostgrest() {
  if (!url || !key) {
    console.warn("[seed] Neither SUPABASE_DB_URL nor SUPABASE_SERVICE_ROLE_KEY configured. Skipping remote seed.");
    return;
  }

  const supabase = createClient(url, key);

  console.log("[seed] Upserting founders into Supabase...");
  for (let i = 0; i < FOUNDERS.length; i++) {
    const f = FOUNDERS[i];
    const { error } = await supabase.from("founders").upsert(
      {
        name: f.name,
        rank: f.rank || "Executive Director",
        role: f.role,
        body: f.body,
        sort_order: i + 1,
      },
      { onConflict: "name" }
    );
    if (error) console.warn(`[seed] Warning upserting founder ${f.name}:`, error.message);
    else console.log(`[seed] Upserted founder: ${f.name}`);
  }

  console.log("[seed] Upserting news items into Supabase...");
  for (let i = 0; i < NEWS_ENTRIES.length; i++) {
    const n = NEWS_ENTRIES[i];
    const { error } = await supabase.from("news").upsert(
      {
        slug: n.slug,
        title: n.title,
        category: n.category,
        date: n.date,
        summary: n.summary,
        body: n.body,
        published: n.published ?? true,
        sort_order: n.sortOrder ?? i + 1,
      },
      { onConflict: "slug" }
    );
    if (error) console.warn(`[seed] Warning upserting news ${n.slug}:`, error.message);
    else console.log(`[seed] Upserted news: ${n.title}`);
  }
}

async function main() {
  if (dbUrl) {
    try {
      await seedDirectPg();
      return;
    } catch (err) {
      console.warn("[seed] Direct PG failed, falling back to PostgREST:", err.message);
    }
  }
  await seedPostgrest();
}

main().then(() => console.log("[seed] Done!")).catch(console.error);
