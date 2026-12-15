/**
 * Mask ตัวเลข: id13 = x-xxxx-xxxxx-xx-x · phone = 0xx-xxx-xxxx
 */
const GROUPS = { id13: [1, 4, 5, 2, 1], phone: [3, 3, 4] };

export const maskDigitCount = (mask) => GROUPS[mask].reduce((a, b) => a + b, 0);

/** ความยาวสูงสุดเมื่อใส่ขีดแล้ว (ใช้เป็น maxLength) */
export const maskMaxLength = (mask) => maskDigitCount(mask) + GROUPS[mask].length - 1;

/** ตัดทุกอย่างที่ไม่ใช่ตัวเลขออก */
export const unmask = (value) => String(value ?? "").replace(/\D/g, "");

/** ใส่ขีดตาม mask ตัวเลขที่เกินถูกตัดทิ้ง */
export function formatMask(value, mask) {
  const digits = unmask(value).slice(0, maskDigitCount(mask));
  const parts = [];
  let i = 0;
  for (const len of GROUPS[mask]) {
    if (i >= digits.length) break;
    parts.push(digits.slice(i, i + len));
    i += len;
  }
  return parts.join("-");
}

/** ตำแหน่งหลังตัวเลขตัวที่ digitIndex ในข้อความที่ใส่ขีดแล้ว (คืนตำแหน่ง caret) */
export function caretAfterDigits(formatted, digitIndex) {
  if (digitIndex <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < formatted.length; i++) {
    if (/\d/.test(formatted[i])) seen++;
    if (seen === digitIndex) return i + 1;
  }
  return formatted.length;
}

/** เลขประจำตัวประชาชน 13 หลัก: ตรวจ checksum (รับแบบมีขีด) */
export function isValidThaiId(value) {
  const digits = String(value ?? "").replace(/-/g, "");
  if (!/^\d{13}$/.test(digits)) return false;
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += Number(digits[i]) * (13 - i);
  return (11 - (sum % 11)) % 10 === Number(digits[12]);
}
