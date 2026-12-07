/**
 * session ของหลังบ้าน (cookie httpOnly) · path นี้ Next ใช้ route handler ก่อน rewrite /api/* ที่ส่งไป PHP
 * ห้ามมี endpoint ของ PHP ชื่อ /admin/session
 * - POST   { email, password } → เข้าสู่ระบบ ตั้ง cookie แล้วคืนผู้ใช้
 * - GET    → ผู้ใช้ปัจจุบัน (ตรวจ token กับ backend ทุกครั้ง) · ไม่มี/หมดอายุ 401 และลบ cookie
 * - DELETE → ออกจากระบบ ลบ cookie และยกเลิก token ที่ backend
 * รูปแบบ response เหมือน PHP: { success, data, message? }
 */
import { NextResponse, type NextRequest } from "next/server";
import type { AdminUser } from "@/types/admin";
import {
  ADMIN_SESSION_COOKIE,
  sessionCookieOptions,
  signSession,
  verifySession,
} from "@/lib/admin/session";
import { messages } from "@/lib/validation/messages";
import { authenticate, fetchMe, isApiError, revoke } from "@/api/server";

const ok = (data: AdminUser | null) => NextResponse.json({ success: true, data });
const fail = (status: number, message: string) => NextResponse.json({ success: false, data: null, message }, { status });

function clearCookie(res: NextResponse): NextResponse {
  res.cookies.set(ADMIN_SESSION_COOKIE, "", sessionCookieOptions(0));
  return res;
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as { email?: unknown; password?: unknown } | null;
  const email = typeof body?.email === "string" ? body.email : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!email || !password) return fail(401, messages.loginFailed);

  try {
    const { token, user } = await authenticate(email, password);
    const res = ok(user);
    res.cookies.set(ADMIN_SESSION_COOKIE, await signSession(token, user), sessionCookieOptions());
    return res;
  } catch (err) {
    if (isApiError(err) && err.code === "UNAUTHORIZED") return fail(401, messages.loginFailed);
    if (isApiError(err)) return fail(502, err.message);
    return fail(500, messages.apiServer);
  }
}

export async function GET(request: NextRequest) {
  const session = await verifySession(request.cookies.get(ADMIN_SESSION_COOKIE)?.value).catch(() => null);
  if (!session) return clearCookie(fail(401, messages.sessionExpired));
  try {
    return ok(await fetchMe(session.token));
  } catch (err) {
    if (isApiError(err) && err.code === "UNAUTHORIZED") return clearCookie(fail(401, messages.sessionExpired));
    return fail(502, isApiError(err) ? err.message : messages.apiServer);
  }
}

export async function DELETE(request: NextRequest) {
  const session = await verifySession(request.cookies.get(ADMIN_SESSION_COOKIE)?.value).catch(() => null);
  // ยกเลิก token ที่ backend ไม่ได้ก็ยังลบ cookie (ผู้ใช้ต้องออกจากระบบได้เสมอ)
  if (session) await revoke(session.token).catch(() => {});
  return clearCookie(ok(null));
}
