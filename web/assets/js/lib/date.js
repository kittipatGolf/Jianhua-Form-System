/**
 * วันที่: เก็บเป็น ค.ศ. (ISO "YYYY-MM-DD") แสดงเป็น พ.ศ. · คำนวณอายุ
 * (รวม src/lib/date.ts และ src/lib/date-th.ts ของระบบเดิม)
 */

export const BE_OFFSET = 543;

export const THAI_MONTHS = [
  "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
  "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม",
];

export const toBE = (yearCE) => yearCE + BE_OFFSET;
export const toCE = (yearBE) => yearBE - BE_OFFSET;

/** จำนวนวันในเดือน (m = 1–12, y = ค.ศ.) */
export function daysInMonth(m, y) {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

const pad = (n, len = 2) => String(n).padStart(len, "0");

/** ISO "YYYY-MM-DD" หรือ Date → {y,m,d} · ไม่ถูกต้อง = null */
export function toYMD(value) {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return { y: value.getFullYear(), m: value.getMonth() + 1, d: value.getDate() };
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value ?? "");
  if (!match) return null;
  const ymd = { y: Number(match[1]), m: Number(match[2]), d: Number(match[3]) };
  if (ymd.m < 1 || ymd.m > 12 || ymd.d < 1 || ymd.d > daysInMonth(ymd.m, ymd.y)) return null;
  return ymd;
}

/** {d,m,y} → "YYYY-MM-DD" */
export const partsToISO = (p) => `${pad(p.y, 4)}-${pad(p.m)}-${pad(p.d)}`;

/** "YYYY-MM-DD" → {d,m,y} หรือ null */
export const isoToParts = (iso) => toYMD(iso);

/** "5 มีนาคม 2560" */
export function formatThaiDate(value) {
  const p = typeof value === "string" ? isoToParts(value) : value;
  if (!p) return "";
  return `${p.d} ${THAI_MONTHS[p.m - 1]} ${toBE(p.y)}`;
}

/** วันนี้ตามเวลาเครื่อง "YYYY-MM-DD" */
export function todayISO(now = new Date()) {
  return partsToISO({ d: now.getDate(), m: now.getMonth() + 1, y: now.getFullYear() });
}

/**
 * อายุเป็นปีและเดือนเต็ม ณ วันที่ `at`
 * กติกาวันสิ้นเดือน: ถ้า `at` เป็นวันสุดท้ายของเดือนและเดือนนั้นไม่มีวันที่ตรงกับวันเกิด ให้นับว่าครบเดือน
 * TODO(PO): กติกานี้ทีมพัฒนาตกลงใช้ แต่ PO ยังไม่ได้ยืนยัน (ดู docs/TODO-design.md)
 */
export function calcAge(birth, at) {
  const b = toYMD(birth);
  const a = toYMD(at);
  if (!b || !a) return null;
  let months = (a.y - b.y) * 12 + (a.m - b.m);
  const isLastDayOfMonth = a.d === daysInMonth(a.m, a.y);
  if (a.d < b.d && !isLastDayOfMonth) months -= 1;
  if (months < 0) return null;
  return { years: Math.floor(months / 12), months: months % 12 };
}

/** "x ปี y เดือน" · คำนวณไม่ได้ = "" */
export function formatAge(birthDate, at) {
  if (!birthDate) return "";
  const result = calcAge(birthDate, at || new Date());
  return result ? `${result.years} ปี ${result.months} เดือน` : "";
}
