import { toBE } from "../lib/date.js";
import { formatPersonName } from "../lib/format.js";

export function formatAdminDateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const parts = new Intl.DateTimeFormat("th-TH-u-ca-gregory", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const part = (type) => parts.find((entry) => entry.type === type)?.value || "";
  return `${part("day")} ${part("month")} ${toBE(Number(part("year")))} · ${part("hour")}:${part("minute")}`;
}

/** วันที่อย่างเดียว แบบเดียวกับ formatAdminDateTime: "1 ธ.ค. 2570" · ค่าว่างหรืออ่านไม่ได้ = "—" */
export function formatAdminDate(value) {
  if (!value) return "—";
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value);
  if (Number.isNaN(date.getTime())) return "—";
  const parts = new Intl.DateTimeFormat("th-TH-u-ca-gregory", { day: "numeric", month: "short", year: "numeric" }).formatToParts(date);
  const part = (type) => parts.find((entry) => entry.type === type)?.value || "";
  return `${part("day")} ${part("month")} ${toBE(Number(part("year")))}`;
}

export const adminStudentName = (application) => formatPersonName(application?.form?.student?.name) || "ไม่ระบุชื่อ";
/** ค่าที่ใช้กรองระดับชั้น: ชั้น (อ.1, ป.1 …) หรือรหัสระดับถ้าระดับนั้นไม่มีชั้นย่อย (เช่น เตรียมอนุบาล) */
export const adminGradeKey = (application) => application?.form?.general?.grade || application?.form?.general?.gradeLevel || "";

/** ชื่อระดับชั้นที่แสดง · options = ผลของ getFormOptions() ใช้แปลงรหัสระดับเป็นชื่อ ("pre-kindergarten" → "เตรียมอนุบาล") */
export function adminGrade(application, options) {
  const general = application?.form?.general || {};
  if (general.grade) return general.grade;
  if (!general.gradeLevel) return "—";
  return options?.gradeLevels?.find((level) => level.value === general.gradeLevel)?.label || general.gradeLevel;
}
