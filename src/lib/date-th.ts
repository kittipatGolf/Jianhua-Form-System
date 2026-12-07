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

export const THAI_MONTHS_SHORT = [
  "ม.ค.",
  "ก.พ.",
  "มี.ค.",
  "เม.ย.",
  "พ.ค.",
  "มิ.ย.",
  "ก.ค.",
  "ส.ค.",
  "ก.ย.",
  "ต.ค.",
  "พ.ย.",
  "ธ.ค.",
] as const;

/** วันที่แบบย่อจาก ISO (วันที่หรือวันเวลา · เวลาท้องถิ่น) เช่น "4 ธ.ค. 2569" · ไม่ถูกต้อง = "" */
export function formatThaiDateShort(iso: string): string {
  const d = parseLocal(iso);
  return d ? `${d.getDate()} ${THAI_MONTHS_SHORT[d.getMonth()]} ${toBE(d.getFullYear())}` : "";
}

/** วันเวลาแบบย่อ เช่น "4 ธ.ค. 2569 · 09:12" · ไม่ถูกต้อง = "" */
export function formatThaiDateTime(iso: string): string {
  const d = parseLocal(iso);
  if (!d) return "";
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${formatThaiDateShort(iso)} · ${hh}:${mm}`;
}

/** "YYYY-MM-DD" = เที่ยงคืนเวลาท้องถิ่น (Date() ตีความเป็น UTC) · วันเวลาเต็มใช้ Date() ตามปกติ */
function parseLocal(iso: string): Date | null {
  if (!iso) return null;
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  const d = dateOnly ? new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3])) : new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
}
