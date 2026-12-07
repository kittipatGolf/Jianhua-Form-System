/**
 * ฟังก์ชันฝั่ง server ของหลังบ้าน: ใช้ใน route handler (src/app/api/admin/...) เท่านั้น ห้ามใช้ในหน้าเว็บ
 * สลับ mock/http เหมือน api อื่น (NEXT_PUBLIC_USE_MOCK)
 */
import * as http from "./_http/auth";
import * as mock from "./_mock/auth";
import { USE_MOCK } from "./config";

const impl = USE_MOCK ? mock : http;

/** ตรวจอีเมล/รหัสผ่าน → token ของ backend + ผู้ใช้ · ไม่ถูกต้อง throw ApiError "UNAUTHORIZED" */
export const authenticate = (email: string, password: string) => impl.authenticate(email, password);
/** ผู้ใช้ของ token นี้ · token ใช้ไม่ได้แล้ว throw ApiError "UNAUTHORIZED" */
export const fetchMe = (token: string) => impl.fetchMe(token);
/** ยกเลิก token ที่ backend */
export const revoke = (token: string) => impl.revoke(token);

export { ApiError, isApiError } from "./errors";
