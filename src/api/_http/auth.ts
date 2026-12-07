// TODO(backend): ยืนยัน endpoint และรูปแบบ token กับทีม PHP
// เรียกจากฝั่ง server เท่านั้น (route handler /api/admin/session) จึงยิงไปที่ PHP_API_URL ตรง
import type { AdminUser } from "@/types/admin";
import { request } from "./client";

export const authenticate = (email: string, password: string) =>
  request<{ token: string; user: AdminUser }>("/admin/auth/login", {
    method: "POST",
    json: { email: email.trim().toLowerCase(), password },
  });

export const fetchMe = (token: string) => request<AdminUser>("/admin/auth/me", { token });

export const revoke = (token: string) => request<void>("/admin/auth/logout", { method: "POST", token });
