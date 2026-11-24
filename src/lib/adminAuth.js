import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "vd_admin_session";
const SESSION_SECRET =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.ADMIN_SESSION_SECRET ||
  "vasundhara-diamond-roof-admin-secret-key-2026";

export function signToken(payload) {
  if (process.env.NODE_ENV === "production" && !process.env.SUPABASE_SERVICE_ROLE_KEY && !process.env.ADMIN_SESSION_SECRET) throw new Error("Administrator session signing is not configured.");
  const data = JSON.stringify({ ...payload, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 });
  const hmac = crypto.createHmac("sha256", SESSION_SECRET);
  hmac.update(data);
  const signature = hmac.digest("hex");
  return Buffer.from(JSON.stringify({ data, signature })).toString("base64url");
}

export function verifyToken(token) {
  try {
    if (process.env.NODE_ENV === "production" && !process.env.SUPABASE_SERVICE_ROLE_KEY && !process.env.ADMIN_SESSION_SECRET) return null;
    if (!token) return null;
    const raw = Buffer.from(token, "base64url").toString("utf-8");
    const { data, signature } = JSON.parse(raw);
    const hmac = crypto.createHmac("sha256", SESSION_SECRET);
    hmac.update(data);
    const expected = hmac.digest("hex");
    if (typeof signature !== "string" || signature.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;

    const parsed = JSON.parse(data);
    if (parsed.exp && parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  const cookie = cookieStore.get(COOKIE_NAME);
  if (!cookie?.value) return null;
  return verifyToken(cookie.value);
}

export function getExpectedCredentials() {
  const email = (process.env.ADMIN_EMAIL || (process.env.NODE_ENV === "production" ? "" : "admin@vasundharadiamondroof.com")).toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || (process.env.NODE_ENV === "production" ? "" : "vasundhara2026");
  return { email, password };
}

export const ADMIN_COOKIE_NAME = COOKIE_NAME;
