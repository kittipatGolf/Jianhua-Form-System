/**
 * กันหน้าหลังบ้าน (/admin/*)
 * - ไม่มี session (หรือหมดอายุ / ลายเซ็นไม่ตรง) → /admin/login?next=<หน้าเดิม>
 * - เปิดหน้าเข้าสู่ระบบตอนมี session อยู่แล้ว → /admin
 * ตรวจแค่ cookie ที่เซ็นไว้ (ไม่เรียก backend) · token ที่ backend ยกเลิกแล้วจะถูกพาออกตอนหน้าเรียก getMe()
 */
import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_ROUTES, isUnder } from "@/lib/admin/routes";
import { ADMIN_SESSION_COOKIE, verifySession } from "@/lib/admin/session";

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const session = await verifySession(request.cookies.get(ADMIN_SESSION_COOKIE)?.value).catch(() => null);
  const onLogin = isUnder(pathname, ADMIN_ROUTES.login);

  if (onLogin) {
    return session ? NextResponse.redirect(new URL(ADMIN_ROUTES.home, request.url)) : NextResponse.next();
  }

  if (!session) {
    const url = new URL(ADMIN_ROUTES.login, request.url);
    if (pathname !== ADMIN_ROUTES.home) url.searchParams.set("next", `${pathname}${search}`);
    const res = NextResponse.redirect(url);
    // cookie เสีย/หมดอายุ: ลบทิ้ง
    if (request.cookies.has(ADMIN_SESSION_COOKIE)) res.cookies.delete(ADMIN_SESSION_COOKIE);
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
