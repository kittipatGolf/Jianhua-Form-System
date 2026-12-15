export const ADMIN_APPLICATION_STATUSES = [
  { value: "", label: "ทุกสถานะ" },
  { value: "slip-pending", label: "รอตรวจสอบ" },
  { value: "slip-resubmitted", label: "แนบหลักฐานใหม่ · รอตรวจสอบ" },
  { value: "submitted", label: "ยังไม่แนบหลักฐาน" },
  { value: "slip-approved", label: "ผ่าน · รอมอบตัว" },
  { value: "handover-done", label: "มอบตัวแล้ว" },
  { value: "slip-rejected", label: "ไม่ผ่าน · หลักฐานไม่ถูกต้อง" },
  { value: "contact-school", label: "ไม่ผ่าน · คุณสมบัติไม่ครบ" },
];

/** แหล่งเดียวสำหรับ badge สถานะใบสมัครทุกหน้า CMS */
export function adminApplicationStatus(application) {
  if (application?.status === "slip-pending" && application?.resubmitted) {
    return { key: "slip-resubmitted", label: "แนบหลักฐานใหม่ · รอตรวจสอบ", tone: "info", style: "solid" };
  }
  const map = {
    submitted: ["ยังไม่แนบหลักฐาน", "secondary", "subtle"],
    "slip-pending": ["รอตรวจสอบ", "warning", "solid"],
    "slip-approved": ["ผ่าน · รอมอบตัว", "primary", "solid"],
    "handover-done": ["มอบตัวแล้ว", "success", "solid"],
    "slip-rejected": ["ไม่ผ่าน · หลักฐานไม่ถูกต้อง", "danger", "solid"],
    "contact-school": ["ไม่ผ่าน · คุณสมบัติไม่ครบ", "danger", "solid"],
  };
  const [label, tone, style] = map[application?.status] || ["ไม่ทราบสถานะ", "secondary", "subtle"];
  return { key: application?.status || "unknown", label, tone, style };
}

export const canReviewApplication = (application) => application?.status === "slip-pending";
