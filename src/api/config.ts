/**
 * NEXT_PUBLIC_USE_MOCK=true (ตั้งต้น) → ใช้ src/api/_mock (ข้อมูลใน localStorage)
 * NEXT_PUBLIC_USE_MOCK=false → ใช้ src/api/_http (PHP backend ผ่าน /api/* ที่ next.config.ts proxy ให้)
 */
export const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== "false";
