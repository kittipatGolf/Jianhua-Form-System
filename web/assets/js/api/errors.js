/** error เดียวที่ทุกฟังก์ชันใน api/ throw: หน้าเว็บแสดง message (ภาษาไทย) ได้เลย */
import { messages } from "../messages.js";

/** code: NETWORK | SERVER | NOT_FOUND | UNAUTHORIZED | VALIDATION | ROUND_CLOSED | STORAGE | UNKNOWN */
export class ApiError extends Error {
  constructor({ code, message, status }) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

export const isApiError = (e) => e instanceof ApiError;

/** ข้อความสำหรับ Toast: ApiError ใช้ message ของมัน · error อื่นใช้ข้อความกลาง */
export const errorMessage = (e, fallback = messages.apiServer) => (isApiError(e) ? e.message : fallback);
