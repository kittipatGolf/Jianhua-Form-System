/**
 * Mask ตัวเลขสำหรับ Input (เขียนเอง ไม่ใช้ library)
 * - id13:  x-xxxx-xxxxx-xx-x (เลขประจำตัวประชาชน 13 หลัก)
 * - phone: 0xx-xxx-xxxx     (เบอร์มือถือ 10 หลัก)
 */
export type MaskType = "id13" | "phone";

/** ความยาวของแต่ละกลุ่มตัวเลข */
const GROUPS: Record<MaskType, readonly number[]> = {
  id13: [1, 4, 5, 2, 1],
  phone: [3, 3, 4],
};

/** จำนวนตัวเลขทั้งหมดของ mask */
export function maskDigitCount(mask: MaskType): number {
  return GROUPS[mask].reduce((a, b) => a + b, 0);
}

/** ความยาวสูงสุดเมื่อใส่ขีดแล้ว (ใช้เป็น maxLength) */
export function maskMaxLength(mask: MaskType): number {
  return maskDigitCount(mask) + GROUPS[mask].length - 1;
}

/** ตัดทุกอย่างที่ไม่ใช่ตัวเลขออก เช่น "1-2345-67890-12-3" → "1234567890123" */
export function unmask(value: string): string {
  return value.replace(/\D/g, "");
}

/** ใส่ขีดตาม mask ตัวเลขที่เกินความยาวจะถูกตัดทิ้ง */
export function formatMask(value: string, mask: MaskType): string {
  const digits = unmask(value).slice(0, maskDigitCount(mask));
  const parts: string[] = [];
  let i = 0;
  for (const len of GROUPS[mask]) {
    if (i >= digits.length) break;
    parts.push(digits.slice(i, i + len));
    i += len;
  }
  return parts.join("-");
}

/** ตำแหน่งในข้อความที่ format แล้ว ซึ่งอยู่หลังตัวเลขตัวที่ `digitIndex` (ใช้คืนตำแหน่ง caret) */
export function caretAfterDigits(formatted: string, digitIndex: number): number {
  if (digitIndex <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < formatted.length; i++) {
    if (/\d/.test(formatted[i])) seen++;
    if (seen === digitIndex) return i + 1;
  }
  return formatted.length;
}
