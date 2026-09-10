import fs from "node:fs";

let env = "";
try {
  env = fs.readFileSync(".env", "utf8");
} catch {}

const envVars = Object.fromEntries(
  env
    .split(/\r?\n/)
    .filter((l) => l.includes("="))
    .map((l) => {
      const idx = l.indexOf("=");
      return [l.slice(0, idx).trim(), l.slice(idx + 1).trim().replace(/^['"]|['"]$/g, "")];
    })
);

const dbUrl = envVars.SUPABASE_DB_URL;
console.log("SUPABASE_DB_URL present:", Boolean(dbUrl));
if (dbUrl) {
  const isPlaceholder = dbUrl.includes("your-project") || dbUrl.includes("YOUR-DB-PASSWORD");
  console.log("SUPABASE_DB_URL is placeholder:", isPlaceholder);
}
