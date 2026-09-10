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

async function testRpc() {
  // Test if an exec_sql or similar RPC exists
  const rpcs = ["exec_sql", "run_sql", "execute_sql", "sql"];
  for (const r of rpcs) {
    const { data, error } = await supabase.rpc(r, { sql: "select 1;" });
    console.log(`RPC ${r}:`, error?.message || "SUCCESS");
  }
}

testRpc();
