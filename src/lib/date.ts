/**
 * คำนวณวันที่แบบไม่ขึ้นกับภาษา (ไม่มี import อื่น เพื่อให้ test รันด้วย node ได้ตรง ๆ)
 */

/** วันที่แบบไม่มีเวลา m = 1–12, y = ค.ศ. */
export type YMD = { y: number; m: number; d: number };

/** จำนวนวันในเดือน (m = 1–12, y = ค.ศ.) */
export function daysInMonth(m: number, y: number): number {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

/** แปลง ISO "YYYY-MM-DD" หรือ Date (ใช้วันที่ตามเวลาท้องถิ่น) เป็น {y,m,d} · ไม่ถูกต้อง = null */
export function toYMD(value: string | Date): YMD | null {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return { y: value.getFullYear(), m: value.getMonth() + 1, d: value.getDate() };
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return null;
  const ymd = { y: Number(match[1]), m: Number(match[2]), d: Number(match[3]) };
  if (ymd.m < 1 || ymd.m > 12 || ymd.d < 1 || ymd.d > daysInMonth(ymd.m, ymd.y)) return null;
  return ymd;
}

/**
 * อายุเป็นปีและเดือนเต็ม ณ วันที่ `at`
 *
 * กติกาวันสิ้นเดือน: ถ้า `at` เป็นวันสุดท้ายของเดือน และเดือนนั้นไม่มีวันที่ตรงกับวันเกิด
 * ให้นับว่าครบเดือนแล้ว เช่น เกิด 31 ม.ค. → 28 ก.พ. = ครบ 1 เดือน
 * และเกิด 29 ก.พ. → 28 ก.พ. ของปีที่ไม่ใช่ปีอธิกสุรทิน = ครบปี
 *
 * TODO(PO): กติกาวันสิ้นเดือนนี้ทีมพัฒนาตกลงใช้ แต่ PO ยังไม่ได้ยืนยัน (ดู docs/TODO-design.md)
 * ถ้า PO ต้องการให้ครบเดือน/ครบปีในวันที่ 1 ของเดือนถัดไปแทน ให้ลบเงื่อนไข isLastDayOfMonth
 * และแก้ test เคส "วันสิ้นเดือน" / "ปีอธิกสุรทิน" ใน date.test.ts
 *
 * คืน null ถ้าวันที่ไม่ถูกต้อง หรือวันเกิดอยู่หลัง `at`
 */
export function calcAge(
  birth: string | Date,
  at: string | Date,
): { years: number; months: number } | null {
  const b = toYMD(birth);
  const a = toYMD(at);
  if (!b || !a) return null;

  let months = (a.y - b.y) * 12 + (a.m - b.m);
  const isLastDayOfMonth = a.d === daysInMonth(a.m, a.y);
  if (a.d < b.d && !isLastDayOfMonth) months -= 1;
  if (months < 0) return null;

  return { years: Math.floor(months / 12), months: months % 12 };
}
