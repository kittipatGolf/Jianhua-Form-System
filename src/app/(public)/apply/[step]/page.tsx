import { notFound } from "next/navigation";
import type { ApplyStepSlug } from "@/types/application";
import { ApplyHeader } from "../_components/ApplyHeader";
import { FamilyStep } from "../_components/FamilyStep";
import { GeneralStep } from "../_components/GeneralStep";
import { OtherStep } from "../_components/OtherStep";
import { StepForm } from "../_components/StepForm";
import { StudentStep } from "../_components/StudentStep";
import { isStepSlug, STEP_SLUGS } from "../_lib/steps";

/** เนื้อหาของแต่ละขั้น */
const STEP_CONTENT: Record<ApplyStepSlug, () => React.JSX.Element> = {
  general: GeneralStep,
  student: StudentStep,
  family: FamilyStep,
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
      <StepForm slug={step}>
        <Content />
      </StepForm>
    </>
  );
}
