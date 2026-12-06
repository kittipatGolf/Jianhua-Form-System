"use client";

import { content } from "@/lib/content";
import { DocChecklistItem, FooterActionBar, FormSheet } from "@/components/form";
import { PageContainer } from "@/components/layouts";
import { stepHref } from "../_lib/routes";
import { APPLY_STEPS } from "../_lib/steps";
import { ApplyStepper } from "./ApplyHeader";
import { useApplyPage } from "./ApplyProvider";

const { prepare } = content.apply;

/** S02 เตรียมไฟล์ก่อนกรอกใบสมัคร (Figma 68:342) */
export function PrepareScreen() {
  const { draftStatus } = useApplyPage("prepare");
  return (
    <PageContainer>
      <FormSheet
        header={<ApplyStepper current={-1} />}
        title={prepare.title}
        description={prepare.description}
        footer={<FooterActionBar backHref="/" nextHref={stepHref(APPLY_STEPS[0].slug)} draftStatus={draftStatus} />}
      >
        <ul className="pt-2 pb-4">
          {prepare.documents.map((doc) => (
            <DocChecklistItem key={doc.title} title={doc.title} tag={doc.tag} />
          ))}
        </ul>
      </FormSheet>
    </PageContainer>
  );
}
