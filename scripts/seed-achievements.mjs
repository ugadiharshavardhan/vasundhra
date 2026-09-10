import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ACHIEVEMENTS } from "../src/data/achievements.js";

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
  console.log("[seed:achievements] Connected to PostgreSQL via SUPABASE_DB_URL");

  const migration = readFileSync(
    path.join(ROOT, "supabase/migrations/0007_achievements.sql"),
    "utf8"
  );
  await client.query(migration);
  console.log("[seed:achievements] Applied 0007_achievements.sql successfully");
  await client.end();
}

async function seedPostgrest() {
  if (!url || !key) {
    console.warn(
      "[seed:achievements] Neither SUPABASE_DB_URL nor SUPABASE_SERVICE_ROLE_KEY configured. Falling back to local store."
    );
    return;
  }

  const supabase = createClient(url, key);

  console.log("[seed:achievements] Upserting achievements into Supabase...");
  for (let i = 0; i < ACHIEVEMENTS.length; i++) {
    const ach = ACHIEVEMENTS[i];
    const { error } = await supabase.from("achievements").upsert(
      {
        title: ach.title,
        subtitle: ach.subtitle,
        highlight: ach.highlight,
        description: ach.description,
        image: ach.image,
        sort_order: ach.sort_order ?? i + 1,
        is_active: ach.is_active ?? true,
      },
      { onConflict: "title" }
    );
    if (error) {
      console.warn(`[seed:achievements] Warning upserting ${ach.title}:`, error.message);
    } else {
      console.log(`[seed:achievements] Upserted achievement: ${ach.title}`);
    }
  }
}

async function main() {
  if (dbUrl) {
    try {
      await seedDirectPg();
      return;
    } catch (err) {
      console.warn(
        "[seed:achievements] Direct PG failed, falling back to PostgREST:",
        err.message
      );
    }
  }
  await seedPostgrest();
}

main()
  .then(() => console.log("[seed:achievements] Done!"))
  .catch(console.error);
