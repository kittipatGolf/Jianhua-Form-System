/**
 * เข้าสู่ระบบหลังบ้าน (เรียกจากหน้าเว็บ)
 * ทุกฟังก์ชันเรียก route handler ของ Next ที่ /api/admin/session ซึ่งเก็บ session ใน cookie httpOnly
 * (browser ไม่เห็น token) · การตรวจกับ mock หรือ PHP สลับอยู่ใน route handler (src/api/server.ts)
 * path นี้ route handler ทำงานก่อน rewrite /api/* ที่ส่งไป PHP จึงห้ามมี endpoint PHP ชื่อ /admin/session
 */
import type { AdminUser, DemoAccount } from "@/types/admin";
import { messages } from "@/lib/validation/messages";
import * as mock from "./_mock/auth";
import { USE_MOCK } from "./config";
import { ApiError } from "./errors";

const SESSION_URL = "/api/admin/session";

type SessionResponse = { success: boolean; data: AdminUser | null; message?: string };

async function sessionRequest(method: "GET" | "POST" | "DELETE", json?: unknown): Promise<AdminUser | null> {
  let res: Response;
  try {
    res = await fetch(SESSION_URL, {
      method,
      headers: { Accept: "application/json", ...(json !== undefined ? { "Content-Type": "application/json" } : {}) },
      body: json !== undefined ? JSON.stringify(json) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new ApiError({ code: "NETWORK", message: messages.apiNetwork });
  }
  const body = (await res.json().catch(() => null)) as SessionResponse | null;
  if (res.ok && body?.success) return body.data;
  if (res.status === 401) {
    throw new ApiError({ code: "UNAUTHORIZED", message: body?.message ?? messages.loginFailed, status: 401 });
  }
  throw new ApiError({ code: "SERVER", message: body?.message ?? messages.apiServer, status: res.status });
}

/** เข้าสู่ระบบ · อีเมลหรือรหัสผ่านผิด throw ApiError "UNAUTHORIZED" (message = messages.loginFailed) */
export async function login(email: string, password: string): Promise<AdminUser> {
  const user = await sessionRequest("POST", { email, password });
  if (!user) throw new ApiError({ code: "SERVER", message: messages.apiServer });
  return user;
}

/** ออกจากระบบ (ลบ cookie และยกเลิก token ที่ backend) */
export async function logout(): Promise<void> {
  await sessionRequest("DELETE");
}

/** บัญชีทดสอบให้กดเข้าสู่ระบบได้ทันที: มีเฉพาะโหมด mock · ต่อ PHP จริงคืน [] เสมอ */
export const getDemoAccounts = (): Promise<DemoAccount[]> =>
  USE_MOCK ? mock.getDemoAccounts() : Promise.resolve([]);

/** ผู้ใช้ที่เข้าสู่ระบบอยู่ · ไม่มี session หรือหมดอายุ → null */
export async function getMe(): Promise<AdminUser | null> {
  try {
    return await sessionRequest("GET");
  } catch (err) {
    if (err instanceof ApiError && err.code === "UNAUTHORIZED") return null;
    throw err;
  }
}
