/**
 * S04 ข้อมูลนักเรียน (Figma 67:3029)
 * test (node --experimental-strip-types) import ไฟล์นี้ผ่าน steps.ts จึงใช้ path แบบ relative + .ts แทน "@/"
 */
import { z } from "zod";
import {
  addressSchema,
  dateSchema,
  fileSchema,
  nameGroupSchema,
  optionalText,
  photo1inSchema,
  refineConditionalFile,
  refineOther,
  requiredSelect,
  thaiIdSchema,
} from "../../../../../lib/validation/schemas.ts";
import { messages } from "../../../../../lib/validation/messages.ts";

/** วันนี้ตามเวลาเครื่อง "YYYY-MM-DD" */
function localTodayISO(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** วันเกิด: เลือกครบและไม่เป็นวันในอนาคต */
const birthDateSchema = () =>
  dateSchema().refine((v) => v <= localTodayISO(), messages.dateInFuture);

export const studentSection = () =>
  z
    .object({
      // 1 ข้อมูลส่วนตัว
      photo: photo1inSchema(),
      name: nameGroupSchema(),
      birthDate: birthDateSchema(),
      bloodType: requiredSelect(),
      medicalConditions: optionalText(),
      // 2 บัตรประชาชนและเอกสาร
      idCard: thaiIdSchema(),
      hasIdCard: requiredSelect(),
      idCardFile: fileSchema({ required: false }),
      birthCertFile: fileSchema(),
      // 3 ที่อยู่
      registeredAddress: addressSchema({ withUpload: true }),
      contactAddress: addressSchema({ withSameAs: true }),
      // 4 ข้อมูลเพิ่มเติม
      ethnicity: requiredSelect(),
      ethnicityOther: z.string(),
      nationality: requiredSelect(),
      nationalityOther: z.string(),
      religion: requiredSelect(),
      religionOther: z.string(),
      hasNameChange: requiredSelect(),
      nameChangeFile: fileSchema({ required: false }),
    })
    .superRefine((v, ctx) => {
      refineOther("ethnicity", "ethnicityOther")(v, ctx);
      refineOther("nationality", "nationalityOther")(v, ctx);
      refineOther("religion", "religionOther")(v, ctx);
      // มีบัตร → แนบสำเนาบัตร · เคยเปลี่ยนชื่อ → แนบหลักฐาน
      refineConditionalFile("hasIdCard", "idCardFile")(v, ctx);
      refineConditionalFile("hasNameChange", "nameChangeFile")(v, ctx);
    });
