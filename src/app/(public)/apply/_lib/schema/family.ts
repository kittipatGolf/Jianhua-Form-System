/**
 * S05 ข้อมูลบิดา มารดา และผู้ปกครอง (Figma 137:6314 · บิดา/มารดาเสียชีวิต 82:10066)
 * test (node --experimental-strip-types) import ไฟล์นี้ผ่าน steps.ts จึงใช้ path แบบ relative + .ts แทน "@/"
 */
import { z } from "zod";
import {
  addressSchema,
  fileSchema,
  nameGroupSchema,
  phoneSchema,
  refineOther,
  requiredSelect,
  thaiIdSchema,
} from "../../../../../lib/validation/schemas.ts";
import { messages } from "../../../../../lib/validation/messages.ts";

/** บิดาหรือมารดาเสียชีวิต: อาชีพ รายได้ และเบอร์โทรไม่บังคับ */
export const isDeceased = (lifeStatus: string) => lifeStatus === "deceased";

/** บิดา / มารดา (PersonSection) */
const personSchema = () =>
  z
    .object({
      name: nameGroupSchema(),
      idCard: thaiIdSchema(),
      idCardFile: fileSchema(),
      ethnicity: requiredSelect(),
      ethnicityOther: z.string(),
      nationality: requiredSelect(),
      nationalityOther: z.string(),
      religion: requiredSelect(),
      religionOther: z.string(),
      lifeStatus: requiredSelect(),
      lifeStatusOther: z.string(),
      occupation: z.string(),
      annualIncome: z.string(),
      phone: z.string(),
      // ติ๊ก "ใช้ที่อยู่เดียวกับนักเรียน" แล้วค่าถูกคัดลอกมา จึงตรวจทุกช่องเหมือนเดิม (รวมสำเนาทะเบียนบ้าน)
      address: addressSchema({ withUpload: true }),
    })
    .superRefine((v, ctx) => {
      refineOther("ethnicity", "ethnicityOther")(v, ctx);
      refineOther("nationality", "nationalityOther")(v, ctx);
      refineOther("religion", "religionOther")(v, ctx);
      refineOther("lifeStatus", "lifeStatusOther")(v, ctx);

      const optional = isDeceased(v.lifeStatus);
      if (!optional && !v.occupation.trim()) {
        ctx.addIssue({ code: "custom", path: ["occupation"], message: messages.required });
      }
      if (!optional && !v.annualIncome) {
        ctx.addIssue({ code: "custom", path: ["annualIncome"], message: messages.requiredSelect });
      }
      // ไม่บังคับก็ยังต้องถูกรูปแบบถ้ากรอกมา
      if ((!optional || v.phone) && !phoneSchema().safeParse(v.phone).success) {
        ctx.addIssue({ code: "custom", path: ["phone"], message: messages.phone });
      }
    });

/** ผู้ปกครอง */
const guardianSchema = () =>
  z
    .object({
      name: nameGroupSchema(),
      relation: requiredSelect(),
      relationOther: z.string(),
      phone: phoneSchema(),
    })
    .superRefine(refineOther("relation", "relationOther"));

export const familySection = () =>
  z.object({
    parentsStatus: requiredSelect(),
    father: personSchema(),
    mother: personSchema(),
    guardian: guardianSchema(),
  });
