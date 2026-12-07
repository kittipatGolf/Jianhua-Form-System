/**
 * ตัวเลือกที่ value ผูกกับเงื่อนไขในโค้ด (ไม่ได้มาจาก getFormOptions)
 * ใช้ทั้งในขั้นฟอร์มและหน้าสรุป S10 ให้ข้อความตรงกัน
 */
import type { StudentType, TuitionReimbursement, YesNo } from "@/types/application";

type Labeled<V extends string> = readonly { value: V; label: string }[];

/** S09 การเบิกค่าเล่าเรียน */
export const TUITION_OPTIONS: Labeled<TuitionReimbursement> = [
  { value: "eligible", label: "เบิกได้" },
  { value: "ineligible", label: "เบิกไม่ได้" },
];

/** S09 ประเภทนักเรียน */
export const STUDENT_TYPE_OPTIONS: Labeled<StudentType> = [
  { value: "day", label: "นักเรียนไป-กลับ" },
  { value: "boarding", label: "นักเรียนประจำ" },
];

/** S04 มี/ไม่มีบัตรประจำตัวประชาชน */
export const HAS_ID_CARD_LABELS: Record<YesNo, string> = {
  yes: "มีบัตรประจำตัวประชาชน",
  no: "ไม่มีบัตรประจำตัวประชาชน",
};

/** S04 เคย/ไม่เคยเปลี่ยนชื่อ-นามสกุล */
export const NAME_CHANGE_LABELS: Record<YesNo, string> = {
  yes: "เคย",
  no: "ไม่เคย",
};

/** หา label จาก value ("" หรือไม่พบ = "") */
export function labelOf(options: readonly { value: string; label: string }[] | undefined, value: string): string {
  return options?.find((o) => o.value === value)?.label ?? "";
}
