/**
 * วันที่แบบไทย: เก็บเป็น ค.ศ. (ISO "YYYY-MM-DD") แสดงเป็น พ.ศ.
 * การคำนวณอายุอยู่ที่ ./date.ts (calcAge)
 */
import { daysInMonth } from "./date";

export { daysInMonth };

export const BE_OFFSET = 543;

export const THAI_MONTHS = [
  "มกราคม",
  "กุมภาพันธ์",
  "มีนาคม",
  "เมษายน",
  "พฤษภาคม",
  "มิถุนายน",
  "กรกฎาคม",
  "สิงหาคม",
  "กันยายน",
  "ตุลาคม",
  "พฤศจิกายน",
  "ธันวาคม",
] as const;

/** ส่วนของวันที่ m = 1–12, y = ค.ศ. */
export type DateParts = { d: number; m: number; y: number };

export const toBE = (yearCE: number) => yearCE + BE_OFFSET;
export const toCE = (yearBE: number) => yearBE - BE_OFFSET;

/** ตรวจว่าเป็นวันที่มีอยู่จริง */
export function isValidParts(p: DateParts): boolean {
  return (
    Number.isInteger(p.d) &&
    Number.isInteger(p.m) &&
    Number.isInteger(p.y) &&
    p.m >= 1 &&
    p.m <= 12 &&
    p.d >= 1 &&
    p.d <= daysInMonth(p.m, p.y)
  );
}

const pad = (n: number, len = 2) => String(n).padStart(len, "0");

/** {d,m,y} → "YYYY-MM-DD" (ค.ศ.) */
export function partsToISO(p: DateParts): string {
  return `${pad(p.y, 4)}-${pad(p.m)}-${pad(p.d)}`;
}

/** "YYYY-MM-DD" (ค.ศ.) → {d,m,y} หรือ null ถ้ารูปแบบไม่ถูก */
export function isoToParts(iso: string): DateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match) return null;
  const parts = { y: Number(match[1]), m: Number(match[2]), d: Number(match[3]) };
  return isValidParts(parts) ? parts : null;
}

/** แสดงวันที่แบบไทย เช่น "5 มีนาคม 2560" */
export function formatThaiDate(value: string | DateParts): string {
  const p = typeof value === "string" ? isoToParts(value) : value;
  if (!p) return "";
  return `${p.d} ${THAI_MONTHS[p.m - 1]} ${toBE(p.y)}`;
}

/** วันนี้ตามเวลาเครื่องเป็น "YYYY-MM-DD" (ค.ศ.) */
export function todayISO(now: Date = new Date()): string {
  return partsToISO({ d: now.getDate(), m: now.getMonth() + 1, y: now.getFullYear() });
}
