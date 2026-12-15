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

export const adminStudentName = (application) => formatPersonName(application?.form?.student?.name) || "ไม่ระบุชื่อ";
export const adminGrade = (application) => application?.form?.general?.grade || application?.form?.general?.gradeLevel || "—";
