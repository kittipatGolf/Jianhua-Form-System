/**
 * เรียก PHP backend · รูปแบบ response: { success: boolean, data: T, message?: string }
 * TODO(backend): ยืนยัน endpoint และรูปแบบ multipart กับทีม PHP
 */
import { API_BASE } from "../config.js";
import { toApplicationPayload } from "../lib/format.js";
import { messages } from "../messages.js";
import { ApiError } from "./errors.js";

export async function request(path, { method = "GET", json, formData } = {}) {
  let res;
  try {
    res = await fetch(`${API_BASE.replace(/\/$/, "")}${path}`, {
      method,
      headers: {
        Accept: "application/json",
        ...(json !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      body: formData ?? (json !== undefined ? JSON.stringify(json) : undefined),
    });
  } catch {
    throw new ApiError({ code: "NETWORK", message: messages.apiNetwork });
  }
  const body = await res.json().catch(() => null);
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

const enc = encodeURIComponent;

export const getHomeContent = () => request("/content/home");
export const getCurrentRound = () => request("/rounds/current");
export const getRounds = () => request("/rounds");
export const getFormOptions = () => request("/options");
/** ฟอร์มสมัครที่เผยแพร่แล้วของรอบที่เปิดอยู่ (GET /api/application-form · ดู docs/form-schema.md) */
export const getApplicationForm = () => request("/application-form");

export function uploadFile(file) {
  const formData = new FormData();
  formData.append("file", file);
  return request("/files", { method: "POST", formData });
}

/** url จาก backend ใช้ได้ตรง ๆ */
export const resolveFileUrl = (url) => Promise.resolve(url ?? "");

export const submitApplication = (form) =>
  request("/applications", { method: "POST", json: toApplicationPayload(form) });

export const getApplication = (id) => request(`/applications/${enc(id)}`);

/** TODO(backend): ยืนยัน endpoint ค้นหาใบสมัครกับ backend PHP */
export const findApplications = ({ firstName, lastName }) => {
  const query = new URLSearchParams({ firstName: firstName.trim(), lastName: lastName.trim() });
  return request(`/applications/search?${query}`);
};

export const submitSlip = (applicationId, slip) =>
  request(`/applications/${enc(applicationId)}/slip`, { method: "POST", json: { fileId: slip.id } });

export const submitAgreement = (applicationId, agreement) =>
  request(`/applications/${enc(applicationId)}/agreement`, { method: "POST", json: agreement });
