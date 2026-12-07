/** ตรวจผู้ใช้หลังบ้านกับข้อมูล mock (ฝั่ง server: เรียกจาก route handler /api/admin/session) */
import { messages } from "@/lib/validation/messages";
import { adminUsers } from "@/mock/data/users";
import { delay } from "@/mock/db";
import type { AdminUser, DemoAccount } from "@/types/admin";
import { ApiError } from "../errors";

const TOKEN_PREFIX = "mock-";

const toUser = ({ id, name, email, role }: AdminUser): AdminUser => ({ id, name, email, role });

export async function authenticate(email: string, password: string): Promise<{ token: string; user: AdminUser }> {
  await delay();
  const found = adminUsers.find((u) => u.email === email.trim().toLowerCase() && u.password === password);
  if (!found) throw new ApiError({ code: "UNAUTHORIZED", message: messages.loginFailed, status: 401 });
  return { token: `${TOKEN_PREFIX}${found.id}`, user: toUser(found) };
}

export async function fetchMe(token: string): Promise<AdminUser> {
  const found = adminUsers.find((u) => `${TOKEN_PREFIX}${u.id}` === token);
  if (!found) throw new ApiError({ code: "UNAUTHORIZED", message: messages.sessionExpired, status: 401 });
  return toUser(found);
}

/** บัญชีทดสอบทั้งหมด (แสดงที่หน้าเข้าสู่ระบบ) */
export async function getDemoAccounts(): Promise<DemoAccount[]> {
  return adminUsers.map(({ name, email, role, password }) => ({ name, email, role, password }));
}

export async function revoke(): Promise<void> {
  // mock ไม่มี token ฝั่ง backend ให้ยกเลิก
}
