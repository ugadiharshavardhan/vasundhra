import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "vd_admin_session";
const SESSION_SECRET =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.ADMIN_SESSION_SECRET ||
  "vasundhara-diamond-roof-admin-secret-key-2026";

export function signToken(payload) {
  const data = JSON.stringify({ ...payload, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 });
  const hmac = crypto.createHmac("sha256", SESSION_SECRET);
  hmac.update(data);
  const signature = hmac.digest("hex");
  return Buffer.from(JSON.stringify({ data, signature })).toString("base64url");
}

export function verifyToken(token) {
  try {
    if (!token) return null;
    const raw = Buffer.from(token, "base64url").toString("utf-8");
    const { data, signature } = JSON.parse(raw);
    const hmac = crypto.createHmac("sha256", SESSION_SECRET);
    hmac.update(data);
    const expected = hmac.digest("hex");
    if (signature !== expected) return null;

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
  const email = (process.env.ADMIN_EMAIL || "admin@vasundharadiamondroof.com").toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || "vasundhara2026";
  return { email, password };
}

export const ADMIN_COOKIE_NAME = COOKIE_NAME;
