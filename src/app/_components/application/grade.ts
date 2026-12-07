import type { GeneralSection } from "@/types/application";
import type { FormOptions } from "@/types/content";
import { labelOf } from "./options";

/** ระดับชั้นที่สมัคร เช่น "ประถมศึกษา ป.1" · ยังไม่มีตัวเลือก (กำลังโหลด) ใช้ชั้นย่อยอย่างเดียว */
export function formatGrade(
  general: Pick<GeneralSection, "gradeLevel" | "grade">,
  options: Pick<FormOptions, "gradeLevels"> | null,
): string {
  const level = labelOf(options?.gradeLevels, general.gradeLevel);
  return [level, general.grade].filter(Boolean).join(" ");
}

const LEVEL_FULL: Record<string, string> = { "อ.": "อนุบาล ", "ป.": "ประถมศึกษาปีที่ ", "ม.": "มัธยมศึกษาปีที่ " };

/**
 * ชื่อชั้นแบบเต็มที่ CMS ใช้ (ตาราง A03 · หัวหน้า A04) เช่น "ป.1" → "ประถมศึกษาปีที่ 1", "อ.2" → "อนุบาล 2"
 * ไม่ต้องรอตัวเลือกจาก API · เตรียมอนุบาล (ไม่มีชั้นย่อย) = "เตรียมอนุบาล"
 */
export function formatGradeFull(general: Pick<GeneralSection, "gradeLevel" | "grade">): string {
  if (general.gradeLevel === "pre-kindergarten") return "เตรียมอนุบาล";
  const match = /^(อ\.|ป\.|ม\.)\s*(\d+)$/.exec(general.grade.trim());
  return match ? `${LEVEL_FULL[match[1]]}${match[2]}` : general.grade;
}
