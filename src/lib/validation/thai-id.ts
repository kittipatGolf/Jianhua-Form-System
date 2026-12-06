/**
 * ตรวจเลขประจำตัวประชาชนไทย 13 หลักด้วย checksum
 * หลักที่ 13 = (11 − (Σ หลักที่ i × (14 − i), i = 1..12) mod 11) mod 10
 * รับได้ทั้งแบบมีขีดและไม่มีขีด
 */
export function isValidThaiId(value: string): boolean {
  const digits = value.replace(/-/g, "");
  if (!/^\d{13}$/.test(digits)) return false;
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += Number(digits[i]) * (13 - i);
  return (11 - (sum % 11)) % 10 === Number(digits[12]);
}
