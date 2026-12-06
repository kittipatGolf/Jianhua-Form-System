/**
 * 4 ขั้นของฟอร์มสมัคร: slug, ชื่อใน Stepper, schema ของขั้น และ sections
 * schema ของแต่ละขั้นตรวจเฉพาะ key ของขั้นนั้นในค่าทั้งฟอร์ม เช่น { general: {...} }
 *
 * TODO(ui): ขั้น student และ family ยังไม่มี UI จึงใช้ pendingSection() ซึ่งผ่านทุกค่า
 * เมื่อทำ UI ของขั้นไหน ให้ใส่ schema จริงของ section แทน (ใช้ชิ้นจาก "@/lib/validation/schemas")
 */
import { z } from "zod";
import type { ApplyStepSlug, GradeLevel } from "@/types/application";
// test (node --experimental-strip-types) import ไฟล์นี้ตรง ๆ จึงใช้ path แบบ relative + .ts แทน "@/"
import { messages } from "../../../../lib/validation/messages.ts";

/** ตัวเลือกบังคับ ("" = ยังไม่เลือก) เหมือน requiredSelect() ใน @/lib/validation/schemas */
const requiredSelect = () => z.string().min(1, messages.requiredSelect);

/** schema ชั่วคราวของขั้นที่ยังไม่มี UI: รับทุกค่า */
const pendingSection = () => z.looseObject({});

/** ระดับชั้นที่ไม่มีชั้นย่อย (ไม่ต้องเลือกชั้น) */
const LEVELS_WITHOUT_GRADE: readonly string[] = ["pre-kindergarten"] satisfies GradeLevel[];

/** เลือกระดับชั้นแล้ว และระดับนั้นมีชั้นย่อยให้เลือก */
export const levelHasGrades = (level: string) => level !== "" && !LEVELS_WITHOUT_GRADE.includes(level);

/** S03 ข้อมูลทั่วไป: ระดับชั้นบังคับ · ชั้นบังคับเมื่อระดับนั้นมีชั้นย่อย · วันที่สมัครระบบเติมให้ */
const generalSection = () =>
  z
    .object({
      gradeLevel: requiredSelect(),
      grade: z.string(),
      applicationDate: z.string(),
    })
    .superRefine((v, ctx) => {
      if (levelHasGrades(v.gradeLevel) && !v.grade) {
        ctx.addIssue({ code: "custom", path: ["grade"], message: messages.requiredSelect });
      }
    });

/** S09 ข้อมูลอื่นๆ */
const otherSection = () =>
  z.object({
    tuitionReimbursement: requiredSelect(),
    studentType: requiredSelect(),
  });

export type StepSection = { id: string; title: string };

export type ApplyStep = {
  slug: ApplyStepSlug;
  /** ชื่อใน Stepper */
  label: string;
  /** รหัสหน้าจอใน Figma */
  screen: string;
  /** schema ของขั้น (ตรวจเฉพาะ key ของขั้นนี้) */
  schema: z.ZodType;
  /** กลุ่มฟิลด์ (SectionCard) ของขั้น */
  sections: readonly StepSection[];
};

export const APPLY_STEPS: readonly ApplyStep[] = [
  {
    slug: "general",
    label: "ข้อมูลทั่วไป",
    screen: "S03",
    schema: z.object({ general: generalSection() }),
    sections: [],
  },
  {
    slug: "student",
    label: "ข้อมูลนักเรียน",
    screen: "S04",
    schema: z.object({ student: pendingSection() }),
    sections: [],
  },
  {
    slug: "family",
    label: "ข้อมูลบิดา มารดา และผู้ปกครอง",
    screen: "S05",
    schema: z.object({ family: pendingSection() }),
    sections: [],
  },
  {
    slug: "other",
    label: "ข้อมูลอื่นๆ",
    screen: "S09",
    schema: z.object({ other: otherSection() }),
    sections: [],
  },
];

export const STEP_SLUGS = APPLY_STEPS.map((s) => s.slug);

export const isStepSlug = (v: string): v is ApplyStepSlug =>
  (STEP_SLUGS as readonly string[]).includes(v);

export const stepIndex = (slug: ApplyStepSlug) => STEP_SLUGS.indexOf(slug);

/** schema ของทุกขั้นรวมกัน (ใช้ตอนตรวจก่อนส่งที่หน้า review) */
export const fullSchema = z.object({
  general: generalSection(),
  student: pendingSection(),
  family: pendingSection(),
  other: otherSection(),
});
