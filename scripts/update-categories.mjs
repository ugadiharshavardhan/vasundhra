import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function loadEnv() {
  for (const name of [".env.local", ".env"]) {
    try {
      const raw = fs.readFileSync(path.join(ROOT, name), "utf8");
      for (const line of raw.split(/\r?\n/)) {
        const m = /^\s*([A-Za-z0-9_]+)\s*=\s*(.*)$/.exec(line);
        if (!m) continue;
        const v = m[2].trim().replace(/^["']|["']$/g, "");
        if (!(m[1] in process.env)) process.env[m[1]] = v;
      }
    } catch {}
  }
}

loadEnv();

const PROJECT_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const DB_URL = process.env.SUPABASE_DB_URL;

async function updateViaPg() {
  const { default: pg } = await import("pg");
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(new URL(DB_URL).hostname);
  const disabled = /[?&]sslmode=disable\b/.test(DB_URL);

  const client = new pg.Client({
    connectionString: DB_URL,
    ssl: local || disabled ? false : { rejectUnauthorized: false },
  });

  await client.connect();
  console.log("Connected to PostgreSQL via SUPABASE_DB_URL.");
  const sql = fs.readFileSync(path.join(ROOT, "supabase/migrations/0010_update_categories.sql"), "utf8");
  await client.query(sql);
  console.log("Applied 0010_update_categories.sql successfully.");
  await client.end();
}

async function updateViaRest() {
  const db = createClient(PROJECT_URL, KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  console.log("Attempting category update via Supabase PostgREST...");

  // Update occasion
  const { error: occErr } = await db.from("jewellery_items").update({ category: "occasion" }).eq("category", "occasion");
  if (occErr) console.warn("Note on occasion:", occErr.message);

  // Attempt pret update
  const { error: pretErr } = await db.from("jewellery_items").update({ category: "pret" }).in("category", ["daily", "baby", "cocktail"]);
  if (pretErr) {
    console.log("Note: jewellery_items table has check constraint active:", pretErr.message);
    console.log("To drop check constraint in Supabase, execute 'supabase/migrations/0010_update_categories.sql' in Supabase SQL editor.");
  } else {
    console.log("Successfully updated jewellery_items categories to pret!");
  }

  // Attempt bridal update
  const { error: brdErr } = await db.from("wedding_jewellery_items").update({ category: "bridal" }).in("category", ["bride", "groom", "engagement"]);
  if (brdErr) {
    console.log("Note: wedding_jewellery_items table has check constraint active:", brdErr.message);
  } else {
    console.log("Successfully updated wedding_jewellery_items categories to bridal!");
  }
}

async function main() {
  if (DB_URL) {
    try {
      await updateViaPg();
      return;
    } catch (e) {
      console.warn("Direct PG failed, trying PostgREST:", e.message);
    }
  }
  await updateViaRest();
}

main().catch(console.error);
