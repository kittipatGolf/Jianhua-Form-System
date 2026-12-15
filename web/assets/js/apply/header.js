/** Stepper 4 ขั้นของฟอร์มสมัคร: ขั้นที่ผ่านแล้วกดย้อนกลับไปแก้ได้ */
import { content } from "../content.js";
import { stepper } from "../../components/ui/stepper/stepper.js";
import { APPLY_STEPS, stepHref } from "./steps.js";

/** @param current -1 = S02 (ยังไม่เริ่ม) · 0–3 = ขั้นฟอร์ม · 4 = S10 (ครบทุกขั้น) */
export function applyStepper(current) {
  return stepper({
    steps: APPLY_STEPS.map((step, i) => ({ label: step.label, href: i < current ? stepHref(step.slug) : undefined })),
    current,
    idleLabel: content.apply.stepperIdle,
    completeLabel: content.apply.stepperComplete,
    ariaLabel: "ขั้นตอนการสมัคร",
  });
}
