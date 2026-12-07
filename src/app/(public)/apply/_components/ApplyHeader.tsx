import { PageTitle } from "@/components/layouts";
import { Stepper } from "@/components/ui";
import { content } from "@/lib/content";
import { stepHref } from "../_lib/routes";
import { APPLY_STEPS } from "../_lib/steps";

/** หัวเรื่องของหน้าสมัคร S02–S10 และ S13 */
export function ApplyHeader() {
  return <PageTitle title={content.titles.apply} subtitle={content.site.tagline} />;
}

/** หัวเรื่องของหน้าหลังส่งใบสมัคร (S11 ชำระเงิน · S12 มอบตัว) */
export function PostSubmitHeader({ title }: { title: string }) {
  return <PageTitle title={title} subtitle={content.site.tagline} />;
}

/**
 * Stepper 4 ขั้นของฟอร์มสมัคร: ขั้นที่ผ่านแล้วกดย้อนกลับไปแก้ได้
 * @param current -1 = S02 (ยังไม่เริ่ม) · 0–3 = ขั้นฟอร์ม · 4 = S10 (ครบทุกขั้น)
 */
export function ApplyStepper({ current }: { current: number }) {
  const steps = APPLY_STEPS.map((step, i) => ({
    label: step.label,
    href: i < current ? stepHref(step.slug) : undefined,
  }));
  return (
    <Stepper
      steps={steps}
      current={current}
      idleLabel={content.apply.stepperIdle}
      completeLabel={content.apply.stepperComplete}
      aria-label="ขั้นตอนการสมัคร"
    />
  );
}
