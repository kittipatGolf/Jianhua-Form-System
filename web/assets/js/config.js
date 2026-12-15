/**
 * ตั้งค่าของเว็บ (แทน NEXT_PUBLIC_USE_MOCK / PHP_API_URL ของระบบเดิม)
 * - USE_MOCK = true: ใช้ข้อมูลจำลองใน localStorage ของเบราว์เซอร์ (api/mock.js) ไม่ต้องมี backend
 * - USE_MOCK = false: เรียก PHP backend ที่ API_BASE (api/http.js)
 *   ถ้า backend อยู่คนละโดเมน/พอร์ตกับหน้าเว็บ ต้องเปิด CORS ที่ backend
 */
export const USE_MOCK = true;

/** เปิดใช้ form renderer จาก schema ฝั่ง CMS · ปิดไว้จนกว่าเจ้าของงานตรวจรับ */
export const USE_FORM_SCHEMA = false;

/** ที่อยู่ของ PHP API เช่น "/api" (โดเมนเดียวกัน) หรือ "http://localhost:8080/api" */
export const API_BASE = "/api";
