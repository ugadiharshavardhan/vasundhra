import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";

let env = fs.readFileSync(".env", "utf8");
const envVars = Object.fromEntries(
  env
    .split(/\r?\n/)
    .filter((l) => l.includes("="))
    .map((l) => {
      const idx = l.indexOf("=");
      return [l.slice(0, idx).trim(), l.slice(idx + 1).trim().replace(/^['"]|['"]$/g, "")];
    })
);

const url = envVars.NEXT_PUBLIC_SUPABASE_URL;
const key = envVars.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(url, key);

async function checkNews() {
  const { data, error } = await supabase.from("news").select("*");
  console.log("Supabase news table response:");
  console.log("Error:", error);
  console.log("Data count:", data?.length);
  if (data) {
    data.forEach((d) => {
      console.log("-", {
        id: d.id,
        title: d.title,
        category: d.category,
        date: d.date,
        start_date: d.start_date,
        end_date: d.end_date,
        location: d.location,
        published: d.published,
      });
    });
  }
}

checkNews();
