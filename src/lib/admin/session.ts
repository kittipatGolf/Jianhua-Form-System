/**
 * session ของหลังบ้าน: cookie httpOnly ที่เซ็นด้วย HMAC-SHA256 (Web Crypto)
 * ค่า = base64url(JSON payload) + "." + base64url(ลายเซ็น)
 * - route handler /api/admin/session เป็นที่เดียวที่สร้าง/ลบ cookie (browser อ่านไม่ได้ ไม่เก็บ token ใน localStorage)
 * - src/proxy.ts ตรวจลายเซ็นและวันหมดอายุได้เองโดยไม่ต้องเรียก backend
 * ใช้ฝั่ง server เท่านั้น
 */
import type { AdminUser } from "@/types/admin";

export const ADMIN_SESSION_COOKIE = "jh_admin_session";
/** อายุ session (วินาที): 8 ชั่วโมง */
export const ADMIN_SESSION_MAX_AGE = 8 * 60 * 60;

export type AdminSession = {
  /** token จาก backend (mock: "mock-<id>") ใช้เรียก backend แทนผู้ใช้ */
  token: string;
  user: AdminUser;
  /** หมดอายุ (epoch วินาที) */
  exp: number;
};

/** ตัวเลือกของ cookie (httpOnly · ใช้ได้ทั้ง /admin และ /api/admin) */
export function sessionCookieOptions(maxAge = ADMIN_SESSION_MAX_AGE) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

const DEV_SECRET = "dev-only-insecure-admin-session-secret";

/** production ต้องตั้ง ADMIN_SESSION_SECRET (ไม่ตั้ง = throw: ไม่มีใครเข้าได้ ดีกว่าใช้ค่าที่เดาได้) */
function secret(): string {
  const value = process.env.ADMIN_SESSION_SECRET;
  if (value) return value;
  if (process.env.NODE_ENV === "production") throw new Error("ADMIN_SESSION_SECRET is not set");
  return DEV_SECRET;
}

let keyPromise: Promise<CryptoKey> | null = null;
function hmacKey(): Promise<CryptoKey> {
  keyPromise ??= crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
  return keyPromise;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(text: string): Uint8Array<ArrayBuffer> {
  const binary = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

/** สร้างค่า cookie จาก token และผู้ใช้ */
export async function signSession(token: string, user: AdminUser): Promise<string> {
  const payload: AdminSession = { token, user, exp: Math.floor(Date.now() / 1000) + ADMIN_SESSION_MAX_AGE };
  const body = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const signature = await crypto.subtle.sign("HMAC", await hmacKey(), new TextEncoder().encode(body));
  return `${body}.${toBase64Url(new Uint8Array(signature))}`;
}

/** อ่านค่า cookie: ลายเซ็นไม่ตรง หมดอายุ หรือรูปแบบผิด → null */
export async function verifySession(value: string | undefined): Promise<AdminSession | null> {
  if (!value) return null;
  const [body, signature, extra] = value.split(".");
  if (!body || !signature || extra !== undefined) return null;
  try {
    const ok = await crypto.subtle.verify(
      "HMAC",
      await hmacKey(),
      fromBase64Url(signature),
      new TextEncoder().encode(body),
    );
    if (!ok) return null;
    const session = JSON.parse(new TextDecoder().decode(fromBase64Url(body))) as AdminSession;
    if (typeof session.exp !== "number" || session.exp * 1000 <= Date.now()) return null;
    if (!session.token || !session.user?.role) return null;
    return session;
  } catch {
    return null;
  }
}
