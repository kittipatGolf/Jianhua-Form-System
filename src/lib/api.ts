// API client กลางของ frontend: ทุกการเรียก backend ผ่านไฟล์นี้
//
// - NEXT_PUBLIC_USE_MOCK=true  -> ใช้ข้อมูล mock (ช่วงทำ UI ก่อน ยังไม่มี backend)
// - NEXT_PUBLIC_USE_MOCK=false -> เรียก /api/* จริง ซึ่ง next.config.ts proxy ไปหา PHP

export const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== "false";

const API_BASE = "/api";

// รูปแบบ response ที่ตกลงกับฝั่ง PHP ไว้ (ให้ PHP ส่ง JSON หน้าตานี้ทุก endpoint)
export type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type FetchOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  // ข้อมูลที่จะคืนเมื่ออยู่ในโหมด mock
  mock?: unknown;
};

export async function apiFetch<T>(
  path: string,
  { body, mock, headers, ...init }: FetchOptions = {},
): Promise<T> {
  if (USE_MOCK && mock !== undefined) {
    await new Promise((r) => setTimeout(r, 300)); // จำลองความหน่วงของเครือข่าย
    return structuredClone(mock) as T;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const json = (await res.json().catch(() => null)) as ApiResponse<T> | null;

  if (!res.ok || !json?.success) {
    throw new ApiError(json?.message ?? `Request failed (${res.status})`, res.status);
  }
  return json.data;
}
