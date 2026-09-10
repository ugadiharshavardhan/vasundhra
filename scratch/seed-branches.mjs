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

const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const defaultBranches = [
  {
    city: "Hyderabad",
    name: "Hyderabad Flagship Palace Salon",
    kind: "Flagship Store",
    address: "Plot No.- 1367/1, Rd Number 67, Jubilee Hills, Hyderabad, Telangana 500033",
    phone: "+91 98490 00000",
    email: "hyderabad@vasundharadiamondroof.com",
    timings: "Mon - Sat: 11:00 AM - 7:00 PM | Sun: 11:30 AM - 5:30 PM",
    image: "/branches/hyderabad.jpg",
    sort_order: 1,
    is_active: true,
  },
  {
    city: "Vijayawada",
    name: "Vijayawada Grand Salon",
    kind: "Store",
    address: "39-1-36, Opposite The Gateway Hotel, MG Road, Labbipet, Vijayawada, Andhra Pradesh 520010",
    phone: "+91 98490 11111",
    email: "vijayawada@vasundharadiamondroof.com",
    timings: "Mon - Sat: 11:00 AM - 7:00 PM | Sun: 11:30 AM - 5:30 PM",
    image: "/branches/vijayawada.jpeg",
    sort_order: 2,
    is_active: true,
  },
  {
    city: "Visakhapatnam",
    name: "Visakhapatnam Private Viewing Salon",
    kind: "Office and consultation",
    address: "Sri Nivasam, D.No. 10-27-1, 2nd Floor, Kailasametta, Facor Layout, Visakhapatnam, Andhra Pradesh 530003",
    phone: "+91 98490 22222",
    email: "vizag@vasundharadiamondroof.com",
    timings: "Mon - Sat: 11:00 AM - 7:00 PM | Sun: 11:30 AM - 5:30 PM",
    image: "/branches/visakhapatnam.jpg",
    sort_order: 3,
    is_active: true,
  },
];

async function seed() {
  const { data: existing } = await supabase.from("branches").select("id");
  if (!existing || existing.length === 0) {
    console.log("Seeding branches into Supabase...");
    const { data, error } = await supabase.from("branches").insert(defaultBranches).select();
    if (error) {
      console.error("Failed to seed branches:", error);
    } else {
      console.log("Seeded branches successfully:", data.length);
    }
  } else {
    console.log("Branches already exist in Supabase:", existing.length);
  }
}

seed();
