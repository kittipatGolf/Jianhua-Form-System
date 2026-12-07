import type { Agreement, Application } from "@/types/application";

/** ต้องมีทั้งผลตรวจสลิปและการลงชื่อของผู้ปกครอง จึงเข้าคิวรับมอบตัว */
export function awaitsHandover(app: Application): app is Application & { agreement: Agreement } {
  return app.status === "slip-approved" && Boolean(app.agreement?.signature);
}
