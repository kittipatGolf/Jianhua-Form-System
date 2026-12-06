import type { z } from "zod";
import type { ApplicationForm, ApplyStepSlug } from "@/types/application";
import { APPLY_ROUTES, isPostSubmitPage, stepHref, type ApplyPageId } from "./routes.ts";
import { APPLY_STEPS, isStepSlug, stepIndex } from "./steps.ts";

/** ข้อมูลของขั้นที่ตัวกันข้ามหน้าใช้ (ส่ง schema ปลอมใน test ได้) */
export type GuardStep = { slug: ApplyStepSlug; schema: z.ZodType };

/**
 * ขั้นแรกที่ยัง validate ไม่ผ่าน (null = ผ่านทุกขั้น)
 * @param upTo ตรวจเฉพาะขั้นก่อน index นี้ (ตั้งต้น = ทุกขั้น)
 */
export function getFirstInvalidStep(
  values: unknown,
  steps: readonly GuardStep[] = APPLY_STEPS,
  upTo: number = steps.length,
): ApplyStepSlug | null {
  for (let i = 0; i < Math.min(upTo, steps.length); i++) {
    if (!steps[i].schema.safeParse(values).success) return steps[i].slug;
  }
  return null;
}

/**
 * หน้าที่ต้องพาไปแทน ถ้าเข้าหน้านี้ไม่ได้ (null = เข้าได้)
 * - ขั้นฟอร์ม / review: ทุกขั้นก่อนหน้าต้อง validate ผ่าน ไม่งั้นไปขั้นแรกที่ยังไม่ผ่าน
 * - payment / agreement / done: ต้องมี applicationId ไม่งั้นไป /apply
 */
export function guardRedirect(
  page: ApplyPageId,
  values: ApplicationForm,
  hasApplication: boolean,
  steps: readonly GuardStep[] = APPLY_STEPS,
): string | null {
  if (isPostSubmitPage(page)) return hasApplication ? null : APPLY_ROUTES.prepare;
  if (page === "prepare") return null;

  const upTo = page === "review" ? steps.length : isStepSlug(page) ? stepIndex(page) : 0;
  const invalid = getFirstInvalidStep(values, steps, upTo);
  return invalid ? stepHref(invalid) : null;
}
