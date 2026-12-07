import type { AdminUser } from "@/types/admin";

/**
 * ผู้ใช้หลังบ้านตัวอย่าง (mock) · รหัสผ่านเก็บแบบข้อความธรรมดาเพราะเป็นข้อมูลทดสอบเท่านั้น
 * ระบบจริงตรวจรหัสผ่านที่ PHP backend
 */
export const adminUsers: (AdminUser & { password: string })[] = [
  { id: "u-admin", name: "สมใจ ใจดี", email: "somjai@jianhua.ac.th", role: "admin", password: "admin1234" },
];
