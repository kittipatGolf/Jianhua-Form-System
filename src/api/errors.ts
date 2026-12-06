/**
 * error เดียวที่ทุกฟังก์ชันใน src/api throw: หน้าเว็บแสดง message (ภาษาไทย) ได้เลย
 */
export type ApiErrorCode =
  | "NETWORK"
  | "SERVER"
  | "NOT_FOUND"
  | "VALIDATION"
  | "ROUND_CLOSED"
  | "STORAGE"
  | "UNKNOWN";

export class ApiError extends Error {
  readonly code: ApiErrorCode;
  /** HTTP status (เฉพาะฝั่ง http) */
  readonly status?: number;

  constructor({ code, message, status }: { code: ApiErrorCode; message: string; status?: number }) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

export const isApiError = (e: unknown): e is ApiError => e instanceof ApiError;
