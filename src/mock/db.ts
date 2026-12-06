/**
 * ฐานข้อมูลจำลองบน localStorage ("jianhua:mock:applications")
 * - เลขใบสมัครรัน JH{ปี}-000001 ขึ้นไป แยกตามปี
 * - delay() หน่วง 300–600ms ให้เหมือนเรียก API จริง
 * ใช้จาก src/api/_mock/ เท่านั้น
 */
import { storageGet, storageSet } from "@/lib/storage/safe-storage";
import type { Application } from "@/types/application";

export const DB_KEY = "jianhua:mock:applications";

/** หน่วงเวลาแบบสุ่ม 300–600ms */
export function delay(min = 300, max = 600): Promise<void> {
  const ms = min + Math.random() * (max - min);
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** id แบบสุ่ม (crypto.randomUUID ถ้ามี) */
export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function readApplications(): Application[] {
  const raw = storageGet("local", DB_KEY);
  if (!raw) return [];
  try {
    const list = JSON.parse(raw) as unknown;
    return Array.isArray(list) ? (list as Application[]) : [];
  } catch {
    return [];
  }
}

/** คืน false ถ้าบันทึกไม่ได้ */
export function writeApplications(list: Application[]): boolean {
  return storageSet("local", DB_KEY, JSON.stringify(list));
}

/** เลขใบสมัครถัดไปของปี เช่น nextApplicationNo(list, 2570) → "JH2570-000001" */
export function nextApplicationNo(list: Application[], yearBE: number): string {
  const prefix = `JH${yearBE}-`;
  const max = list
    .filter((a) => a.no.startsWith(prefix))
    .reduce((n, a) => Math.max(n, Number(a.no.slice(prefix.length)) || 0), 0);
  return `${prefix}${String(max + 1).padStart(6, "0")}`;
}
