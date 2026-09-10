import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";

let env = "";
try {
  env = fs.readFileSync(".env", "utf8");
} catch {
  try {
    env = fs.readFileSync(".env.local", "utf8");
  } catch {}
}

const envVars = {};
for (const line of env.split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)$/);
  if (m) envVars[m[1]] = m[2].trim().replace(/^['"]|['"]$/g, "");
}

const url = envVars.NEXT_PUBLIC_SUPABASE_URL;
const key = envVars.SUPABASE_SERVICE_ROLE_KEY || envVars.NEXT_PUBLIC_SUPABASE_ANON_KEY;
console.log("Supabase URL configured:", Boolean(url));
console.log("Supabase Service Role / Anon Key configured:", Boolean(key));

if (!url || !key) {
  console.error("Missing Supabase configuration in .env");
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function checkDatabase() {
  const tables = [
    "jewellery_items",
    "wedding_jewellery_items",
    "news",
    "founders",
    "branches",
    "achievements",
    "site_settings",
    "item_enquiries",
    "private_viewings",
  ];

  console.log("\n--- Checking Database Tables ---");
  for (const t of tables) {
    try {
      const { data, count, error } = await supabase
        .from(t)
        .select("id", { count: "exact", head: true });
      if (error) {
        console.log(`[x] ${t}: FAILED -> ${error.message} (${error.code})`);
      } else {
        console.log(`[✓] ${t}: OK (count: ${count ?? 0})`);
      }
    } catch (e) {
      console.log(`[x] ${t}: EXCEPTION -> ${e.message}`);
    }
  }

  console.log("\n--- Checking Storage Buckets ---");
  try {
    const { data: buckets, error: bErr } = await supabase.storage.listBuckets();
    if (bErr) {
      console.log(`[x] Storage listBuckets error: ${bErr.message}`);
    } else {
      console.log("Buckets:", buckets.map((b) => `${b.name} (public: ${b.public})`));
      const hasJewelleryImages = buckets.some((b) => b.name === "jewellery-images");
      if (!hasJewelleryImages) {
        console.log("Creating public bucket 'jewellery-images'...");
        const { data: created, error: cErr } = await supabase.storage.createBucket(
          "jewellery-images",
          { public: true }
        );
        if (cErr) {
          console.log(`[x] Failed to create bucket: ${cErr.message}`);
        } else {
          console.log("[✓] Created bucket 'jewellery-images' successfully!");
        }
      }
    }
  } catch (e) {
    console.log(`[x] Storage check exception: ${e.message}`);
  }
}

checkDatabase();
