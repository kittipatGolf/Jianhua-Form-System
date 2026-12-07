/**
 * เส้นทางของ CMS · ใช้ทั้ง src/proxy.ts (กันเข้าหน้า) และ Sidebar ให้ตรงกันที่เดียว
 */
import type { AdminRole } from "@/types/admin";

export const ADMIN_ROUTES = {
  home: "/admin",
  login: "/admin/login",
  applications: "/admin/applications",
  slips: "/admin/slips",
  handover: "/admin/handover",
  rounds: "/admin/rounds",
  form: "/admin/form",
  content: "/admin/content",
  users: "/admin/users",
} as const;

export const ADMIN_ROLE_LABEL: Record<AdminRole, string> = {
  admin: "ผู้ดูแลระบบ",
};

/** pathname อยู่ใต้ route นี้ไหม เช่น isUnder("/admin/form/edit", "/admin/form") → true */
export function isUnder(pathname: string, route: string): boolean {
  return pathname === route || pathname.startsWith(`${route}/`);
}

/**
 * ปลายทางหลังเข้าสู่ระบบจาก ?next= (กัน open redirect: รับเฉพาะ path ใต้ /admin)
 * ไม่ถูกต้อง → /admin
 */
export function safeAdminNext(next: string | null | undefined): string {
  if (!next || !next.startsWith("/admin") || next.startsWith("//") || isUnder(next, ADMIN_ROUTES.login)) {
    return ADMIN_ROUTES.home;
  }
  return next;
}

/** แท็บของหน้ารายละเอียดใบสมัคร (A04 · ?tab=) */
export const APPLICATION_TABS = ["info", "payment", "handover", "files"] as const;
export type ApplicationTab = (typeof APPLICATION_TABS)[number];

/** หน้ารายละเอียดใบสมัคร เช่น /admin/applications/abc?tab=payment (แท็บแรกไม่ใส่ ?tab) */
export function adminApplicationHref(id: string, tab?: ApplicationTab): string {
  const path = `${ADMIN_ROUTES.applications}/${encodeURIComponent(id)}`;
  return tab && tab !== "info" ? `${path}?tab=${tab}` : path;
}

export function adminRoundHref(year: number): string {
  return `${ADMIN_ROUTES.rounds}/${year}`;
}

export function adminRoundFormHref(year: number): string {
  return `${adminRoundHref(year)}/form`;
}

export function getAdminRoundYear(pathname: string): number | undefined {
  if (!isUnder(pathname, ADMIN_ROUTES.rounds)) return undefined;
  const match = /^(\d{4})(?:\/form)?$/.exec(pathname.slice(ADMIN_ROUTES.rounds.length + 1));
  return match ? Number(match[1]) : undefined;
}
