/** ไฟล์แนบทั้งหมดของใบสมัคร พร้อมชื่อเอกสารและขั้นที่มา (A04 การ์ด/แท็บไฟล์แนบ) */
import type { Application, FileRef } from "@/types/application";
import { APPLICATION_STEPS } from "./steps";

export type ApplicationFile = {
  file: FileRef;
  /** ชื่อเอกสาร เช่น "สำเนาสูติบัตร" */
  label: string;
  /** ที่มา เช่น "ขั้นที่ 2" หรือ "การชำระเงิน" */
  source: string;
};

const stepNo = (slug: (typeof APPLICATION_STEPS)[number]["slug"]) =>
  `ขั้นที่ ${APPLICATION_STEPS.findIndex((s) => s.slug === slug) + 1}`;

/** เรียงตามภาพ A04d: สลิป → ขั้นที่ 2 → ขั้นที่ 3 (ไม่มีไฟล์ = ไม่แสดง) */
export function listApplicationFiles(a: Application): ApplicationFile[] {
  const { student, family } = a.form;
  const entries: [FileRef | null | undefined, string, string][] = [
    [a.slip, "สลิปโอนเงิน", "การชำระเงิน"],
    [student.photo, "รูปถ่ายนักเรียน 1 นิ้ว", stepNo("student")],
    [student.birthCertFile, "สำเนาสูติบัตร", stepNo("student")],
    [student.idCardFile, "สำเนาบัตรประจำตัวประชาชนนักเรียน", stepNo("student")],
    [student.houseRegFile, "สำเนาทะเบียนบ้านนักเรียน", stepNo("student")],
    [student.nameChangeFile, "หลักฐานการเปลี่ยนชื่อ – นามสกุล", stepNo("student")],
    [family.father.idCardFile, "สำเนาบัตรประจำตัวประชาชนบิดา", stepNo("family")],
    [family.father.houseRegFile, "สำเนาทะเบียนบ้านบิดา", stepNo("family")],
    [family.mother.idCardFile, "สำเนาบัตรประจำตัวประชาชนมารดา", stepNo("family")],
    [family.mother.houseRegFile, "สำเนาทะเบียนบ้านมารดา", stepNo("family")],
  ];
  return entries.flatMap(([file, label, source]) => (file ? [{ file, label, source }] : []));
}
