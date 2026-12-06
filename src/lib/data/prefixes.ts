/** ค่าคงที่ของตัวเลือก "อื่นๆ (ระบุ)" ใช้ทั้ง Select, Radio และคำนำหน้าชื่อ */
export const OTHER_VALUE = "other";
export const OTHER_LABEL = "อื่นๆ (ระบุ)";

export type PrefixSet = "student" | "father" | "mother" | "guardian";

/** คำนำหน้าชื่อของแต่ละกลุ่ม (ชุดที่มี OTHER_VALUE จะแสดงช่อง "ระบุ" เมื่อเลือก) */
export const PREFIX_SETS: Record<PrefixSet, readonly string[]> = {
  student: ["เด็กชาย", "เด็กหญิง", "นาย", "นางสาว"],
  father: ["นาย", OTHER_VALUE],
  mother: ["นาง", "นางสาว", OTHER_VALUE],
  guardian: ["นาย", "นาง", "นางสาว", OTHER_VALUE],
};

/** ตัวเลือกคำนำหน้าสำหรับ Select */
export function prefixOptions(set: PrefixSet) {
  return PREFIX_SETS[set].map((v) => ({
    value: v,
    label: v === OTHER_VALUE ? OTHER_LABEL : v,
  }));
}
