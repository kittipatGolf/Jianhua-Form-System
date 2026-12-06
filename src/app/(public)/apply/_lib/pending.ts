import type { Application } from "@/types/application";

/** ขั้นที่ใบสมัครที่ส่งแล้วยังค้างอยู่ */
export type PendingStep = "payment" | "agreement";

/**
 * ใบสมัครที่ส่งแล้วยังค้างขั้นไหน (null = ดำเนินการครบแล้ว)
 * - ยังไม่แนบสลิป หรือสลิปไม่ผ่าน → ชำระค่าสมัคร
 * - ยังไม่มอบตัว → มอบตัว
 */
export function getPendingStep(app: Pick<Application, "status" | "slip" | "agreement">): PendingStep | null {
  if (app.status === "handover-done") return null;
  if (!app.slip || app.status === "submitted" || app.status === "slip-rejected") return "payment";
  if (!app.agreement) return "agreement";
  return null;
}
