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

async function updateFutureExhibitions() {
  const { data: existing } = await supabase.from("news").select("*");
  console.log("Current existing news count:", existing?.length);

  // Update existing row with future exhibition dates
  if (existing && existing.length > 0) {
    const ex1 = existing.find((n) => n.category === "Exhibition") || existing[0];
    const update1 = {
      title: "Winter Royal Heritage Showcase: Rare Nizam-Era Polki & Emerald Suites",
      category: "Exhibition",
      date: "2026-11-14",
      summary: "A private curation of closed-setting syndicate polki and antique Colombian emerald masterpieces exhibited at the flagship Jubilee Hills salon.",
    };
    const { error: err1 } = await supabase.from("news").update(update1).eq("id", ex1.id);
    console.log("Update ex1 in Supabase:", err1 ? err1.message : "SUCCESS");

    if (existing.length > 1) {
      const ex2 = existing[1];
      const update2 = {
        title: "The Bespoke Bridal Atelier: Winter Haute Joaillerie Exhibition",
        category: "Exhibition",
        date: "2026-12-05",
        summary: "Introducing private bridal consultations and exclusive previews for the upcoming winter wedding season in Vijayawada & Visakhapatnam.",
      };
      const { error: err2 } = await supabase.from("news").update(update2).eq("id", ex2.id);
      console.log("Update ex2 in Supabase:", err2 ? err2.message : "SUCCESS");
    }
  }

  const { data: updated } = await supabase.from("news").select("*");
  console.log("Updated news from Supabase:");
  updated?.forEach((u) => console.log(u.title, "|", u.category, "|", u.date));
}

updateFutureExhibitions();
