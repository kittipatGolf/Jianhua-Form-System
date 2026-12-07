import type { Application } from "@/types/application";
import type { ApplicationRow } from "@/types/admin";

/** ใบสมัคร → แถวในตาราง (ใช้ใน mock และฝั่ง http ถ้า backend ส่งใบสมัครเต็มมา) */
export function toApplicationRow(a: Application): ApplicationRow {
  return {
    id: a.id,
    no: a.no,
    status: a.status,
    createdAt: a.createdAt,
    studentName: a.form.student.name,
    gradeLevel: a.form.general.gradeLevel,
    grade: a.form.general.grade,
    idCard: a.form.student.idCard.replace(/\D/g, ""),
  };
}
