const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype;

/**
 * รวมค่าจาก `source` ทับ `defaults` แบบลึก (เฉพาะ plain object)
 * ใช้เติมฟิลด์ที่เพิ่มใหม่ในฟอร์มให้ร่างเก่า · array และค่าอื่นใช้ของ source ทั้งก้อน
 */
export function mergeDeep<T>(defaults: T, source: unknown): T {
  if (!isPlainObject(defaults) || !isPlainObject(source)) {
    return (source === undefined ? defaults : source) as T;
  }
  const out: Record<string, unknown> = { ...defaults };
  for (const [key, value] of Object.entries(source)) {
    out[key] = key in defaults ? mergeDeep((defaults as Record<string, unknown>)[key], value) : value;
  }
  return out as T;
}
