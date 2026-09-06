/* Create the jewellery tables and fill them from src/data/jewelleryCatalogue.js.
   ══════════════════════════════════════════════════════════════════════

     npm run seed:jewellery

   Two ways in, and the script picks whichever the environment can support:

     SUPABASE_DB_URL is set   Connects to Postgres directly, runs
                              supabase/migrations/0001_jewellery.sql, then
                              writes the rows. Creates the tables itself —
                              nothing to do by hand.

     otherwise                Writes the rows over PostgREST with the service
                              role key. Neither the anon nor the service key
                              can issue DDL through PostgREST, so the tables
                              have to exist already; the script says so, with
                              the file to run, rather than failing obscurely.

   The connection string is in the Supabase dashboard under Connect →
   Session pooler. Use the pooler rather than the direct host: direct
   connections are IPv6-only on the free plan and time out from most home
   networks.

   Re-running is safe either way — the migration is guarded statement by
   statement, and the rows are upserted on `code`, so an edit to the
   catalogue corrects a row instead of adding a second one. */

import { createClient } from "@supabase/supabase-js";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { readFileSync, readdirSync } from "node:fs";

import {
  JEWELLERY_ITEMS,
  WEDDING_ITEMS,
} from "../src/data/jewelleryCatalogue.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MIGRATIONS = "supabase/migrations";

/* Every migration, in filename order. They are numbered, guarded and
   idempotent, so applying the whole directory every time is both the
   simplest thing and the only one that cannot leave a database half a
   version behind. */
function migrationFiles() {
  return readdirSync(path.join(ROOT, MIGRATIONS))
    .filter((f) => f.endsWith(".sql"))
    .sort();
}

/* --env-file is the tidy way in, but a bare `node scripts/…` should still
   work rather than fail with an unexplained "missing key". */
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

const PROJECT_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;   /* not `URL` — that shadows the global constructor */
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const DB_URL = process.env.SUPABASE_DB_URL;

/* The catalogue's field names and the table's column names are close but not
   identical, and this is the one place that knows the difference. */
const asRow = (item) => ({
  code: item.code,
  plate_no: item.id,
  category: item.category,
  title: item.title,
  alt: item.alt,
  image: item.image,
  metal_type: item.metalType,
  gold_quality: item.goldQuality,
  gross_weight_g: item.grossWeightG,
  net_weight_g: item.netWeightG,
  stones: item.stones,
  price_inr: item.price_inr ?? null,
  sort_order: item.sort,
  is_active: true,
});

const TABLES = [
  ["jewellery_items", JEWELLERY_ITEMS],
  ["wedding_jewellery_items", WEDDING_ITEMS],
];

/* ── the whole job, over a real Postgres connection ─────────────────── */
async function viaPostgres() {
  const { default: pg } = await import("pg");

  /* Supabase's pooler presents a certificate that does not chain to a root
     Node ships, so verification is turned off there. The channel is still
     encrypted; what is given up is proof of who is on the other end, on a
     connection whose host came from the operator seconds earlier.

     A local Postgres usually speaks no TLS at all and refuses the handshake
     outright, so asking for SSL unconditionally would make the one database
     anybody can test against the one it cannot reach. */
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(new URL(DB_URL).hostname);
  const disabled = /[?&]sslmode=disable\b/.test(DB_URL);

  const client = new pg.Client({
    connectionString: DB_URL,
    ssl: local || disabled ? false : { rejectUnauthorized: false },
  });

  await client.connect();
  console.log("  connected over Postgres\n");

  for (const file of migrationFiles()) {
    await client.query(readFileSync(path.join(ROOT, MIGRATIONS, file), "utf8"));
    console.log(`  ✓  ${file} applied`);
  }

  for (const [table, items] of TABLES) {
    /* One statement per table rather than one per row: the rows are built as
       a json array and unnested, so the catalogue arrives in a single round
       trip and either lands whole or not at all. */
    const rows = items.map(asRow);
    await client.query(
      `insert into public.${table}
         (code, plate_no, category, title, alt, image,
          metal_type, gold_quality, gross_weight_g, net_weight_g, stones,
          price_inr, sort_order, is_active)
       select
         r.code, r.plate_no, r.category, r.title, r.alt, r.image,
         r.metal_type, r.gold_quality, r.gross_weight_g, r.net_weight_g, r.stones,
         r.price_inr, r.sort_order, r.is_active
       from jsonb_to_recordset($1::jsonb) as r(
         code text, plate_no text, category text, title text, alt text,
         image text, metal_type text, gold_quality text,
         gross_weight_g numeric(8,2), net_weight_g numeric(8,2), stones text,
         price_inr numeric(12,2), sort_order integer, is_active boolean
       )
       on conflict (code) do update set
         plate_no   = excluded.plate_no,
         category   = excluded.category,
         title          = excluded.title,
         alt            = excluded.alt,
         image          = excluded.image,
         metal_type     = excluded.metal_type,
         gold_quality   = excluded.gold_quality,
         gross_weight_g = excluded.gross_weight_g,
         net_weight_g   = excluded.net_weight_g,
         stones         = excluded.stones,
         price_inr      = excluded.price_inr,
         sort_order = excluded.sort_order,
         is_active  = excluded.is_active`,
      [JSON.stringify(rows)]
    );

    const { rows: tally } = await client.query(
      `select category, count(*)::int as n
         from public.${table} where is_active
        group by category order by min(sort_order)`
    );
    console.log(
      `  ✓  ${table}: ${rows.length} written —`,
      Object.fromEntries(tally.map((t) => [t.category, t.n]))
    );
  }

  await client.end();
}

/* ── rows only, over PostgREST ──────────────────────────────────────── */
async function viaRest() {
  const db = createClient(PROJECT_URL, KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  for (const [table, items] of TABLES) {
    const rows = items.map(asRow);
    const { error } = await db.from(table).upsert(rows, { onConflict: "code" });

    if (error) {
      /* PGRST205 is PostgREST's "I have never heard of that table", which
         here always means the migration has not been run. Anything else is a
         real failure and is reported as itself. */
      const missing =
        error.code === "PGRST205" ||
        /schema cache|does not exist/i.test(error.message);

      console.error(`\n  ✕  ${table}: ${error.message}`);
      if (missing) {
        console.error(
          `\n  The tables do not exist yet, and a service role key cannot\n` +
            `  create them — PostgREST does not carry DDL. Either:\n\n` +
            `    · put the Postgres connection string in .env as\n` +
            `      SUPABASE_DB_URL (dashboard → Connect → Session pooler)\n` +
            `      and run this again — it will create them itself; or\n` +
            `    · paste every file in ${MIGRATIONS}/ into the SQL editor once.\n`
        );
      }
      return false;
    }

    const { data } = await db.from(table).select("category").eq("is_active", true);
    const tally = {};
    for (const row of data ?? []) tally[row.category] = (tally[row.category] ?? 0) + 1;
    console.log(`  ✓  ${table}: ${rows.length} written —`, tally);
  }

  return true;
}

if (!PROJECT_URL || !KEY) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.\n" +
      "Both live in .env — see .env.example."
  );
  process.exit(1);
}

console.log(`\nSeeding ${PROJECT_URL}`);
console.log(DB_URL ? "  route: Postgres (creates the tables too)\n" : "  route: PostgREST (tables must exist)\n");

const ok = DB_URL ? (await viaPostgres(), true) : await viaRest();
if (!ok) process.exit(1);

console.log("\nDone.\n");
