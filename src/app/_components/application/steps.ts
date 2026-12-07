/** ขั้นของฟอร์มสมัคร (ชื่อและลำดับ) ใช้ทั้ง Stepper ฝั่งผู้ปกครอง หน้าสรุป S10 และหน้ารายละเอียดใน CMS */
import type { ApplyStepSlug } from "@/types/application";

export const APPLICATION_STEPS: readonly { slug: ApplyStepSlug; label: string }[] = [
  { slug: "general", label: "ข้อมูลทั่วไป" },
  { slug: "student", label: "ข้อมูลนักเรียน" },
  { slug: "family", label: "ข้อมูลบิดา มารดา และผู้ปกครอง" },
  { slug: "other", label: "ข้อมูลอื่นๆ" },
];

export const stepLabel = (slug: ApplyStepSlug): string =>
  APPLICATION_STEPS.find((s) => s.slug === slug)?.label ?? "";

/** "ขั้นที่ 2 · ข้อมูลนักเรียน" */
export const stepTitle = (slug: ApplyStepSlug): string =>
  `ขั้นที่ ${APPLICATION_STEPS.findIndex((s) => s.slug === slug) + 1} · ${stepLabel(slug)}`;
