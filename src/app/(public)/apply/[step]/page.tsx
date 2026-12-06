import { notFound } from "next/navigation";
import type { ApplyStepSlug } from "@/types/application";
import { ApplyHeader } from "../_components/ApplyHeader";
import { StepScreen } from "../_components/ApplyScreens";
import { GeneralStep } from "../_components/GeneralStep";
import { OtherStep } from "../_components/OtherStep";
import { StepForm } from "../_components/StepForm";
import { isStepSlug, STEP_SLUGS } from "../_lib/steps";

/** เนื้อหาของขั้นที่ทำ UI จริงแล้ว · ขั้นที่ยังไม่มีใช้ StepScreen ชั่วคราว (ApplyScreens.tsx) */
const STEP_CONTENT: Partial<Record<ApplyStepSlug, () => React.JSX.Element>> = {
  general: GeneralStep,
  other: OtherStep,
};

/** ขั้นฟอร์ม: general (S03) · student (S04) · family (S05) · other (S09) · slug อื่น → 404 */
export function generateStaticParams() {
  return STEP_SLUGS.map((step) => ({ step }));
}

export default async function ApplyStepPage({ params }: PageProps<"/apply/[step]">) {
  const { step } = await params;
  if (!isStepSlug(step)) notFound();
  const Content = STEP_CONTENT[step];
  return (
    <>
      <ApplyHeader />
      {Content ? (
        <StepForm slug={step}>
          <Content />
        </StepForm>
      ) : (
        <StepScreen slug={step} />
      )}
    </>
  );
}
