"use client";

import { useRouter } from "next/navigation";
import type { FormEvent, ReactNode } from "react";
import type { ApplyStepSlug } from "@/types/application";
import { content } from "@/lib/content";
import { focusFirstInvalidWhenReady } from "@/lib/focus";
import { FooterActionBar, FormSheet } from "@/components/form";
import { PageContainer } from "@/components/layouts";
import { APPLY_ROUTES, stepHref } from "../_lib/routes";
import { APPLY_STEPS, stepIndex } from "../_lib/steps";
import { ApplyStepper } from "./ApplyHeader";
import { useApplyPage } from "./ApplyProvider";

/**
 * โครงของขั้นฟอร์ม S03–S09: Stepper + การ์ด (หัวเรื่องขั้น) + แถบปุ่ม
 * กดถัดไป → ตรวจ schema ของขั้นนี้ · ผ่าน = ไปขั้นถัดไป · ไม่ผ่าน = เลื่อนจอไปช่องแรกที่ error แล้ว focus
 */
export function StepForm({ slug, children }: { slug: ApplyStepSlug; children: ReactNode }) {
  const { form, draftStatus } = useApplyPage(slug);
  const router = useRouter();

  const i = stepIndex(slug);
  const step = APPLY_STEPS[i];
  const backHref = i === 0 ? APPLY_ROUTES.prepare : stepHref(APPLY_STEPS[i - 1].slug);
  const nextHref = i === APPLY_STEPS.length - 1 ? APPLY_ROUTES.review : stepHref(APPLY_STEPS[i + 1].slug);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    const formEl = e.currentTarget;
    return form.handleSubmit(
      () => router.push(nextHref),
      () => focusFirstInvalidWhenReady(formEl),
    )(e);
  };

  return (
    <PageContainer>
      <form onSubmit={onSubmit} noValidate>
        <FormSheet
          header={<ApplyStepper current={i} />}
          title={step.label}
          description={content.apply.stepDescription}
          footer={<FooterActionBar backHref={backHref} nextType="submit" draftStatus={draftStatus} />}
        >
          {children}
        </FormSheet>
      </form>
    </PageContainer>
  );
}
