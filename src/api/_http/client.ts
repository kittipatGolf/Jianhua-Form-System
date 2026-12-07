/**
 * fetch ไปยัง PHP backend
 * - browser: เรียก /api/* (next.config.ts rewrite ไปที่ PHP_API_URL จึงไม่ติด CORS)
 * - server: เรียก PHP_API_URL ตรง
 * รูปแบบ response ที่ตกลงกับ PHP: { success: boolean, data: T, message?: string }
 */
import { messages } from "@/lib/validation/messages";
import { ApiError } from "../errors";

type ApiResponse<T> = { success: boolean; data: T; message?: string };

function baseUrl(): string {
  if (typeof window !== "undefined") return "/api";
  const url = process.env.PHP_API_URL;
  if (!url) throw new ApiError({ code: "SERVER", message: messages.apiServer });
  return url.replace(/\/$/, "");
}

export async function request<T>(
  path: string,
  init: {
    method?: "GET" | "POST" | "PUT" | "DELETE";
    json?: unknown;
    formData?: FormData;
    /** token ของผู้ใช้หลังบ้าน (ฝั่ง server ส่งแทนผู้ใช้เป็น Authorization: Bearer) */
    token?: string;
  } = {},
): Promise<T> {
  const { method = "GET", json, formData, token } = init;
  let res: Response;
  try {
    res = await fetch(`${baseUrl()}${path}`, {
      method,
      headers: {
        Accept: "application/json",
        ...(json !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData ?? (json !== undefined ? JSON.stringify(json) : undefined),
    });
  } catch {
    throw new ApiError({ code: "NETWORK", message: messages.apiNetwork });
  }

  const body = (await res.json().catch(() => null)) as ApiResponse<T> | null;
  if (res.ok && body?.success) return body.data;

  const code =
    res.status === 404
      ? "NOT_FOUND"
      : res.status === 401
        ? "UNAUTHORIZED"
        : res.status === 422 || res.status === 400
          ? "VALIDATION"
          : "SERVER";
  const fallback = code === "NOT_FOUND" ? messages.apiNotFound : messages.apiServer;
  throw new ApiError({ code, message: body?.message ?? fallback, status: res.status });
}
