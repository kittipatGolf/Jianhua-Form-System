"use client";

/**
 * ⚠️ ไฟล์ชั่วคราว: เนื้อหาโครงของแต่ละหน้าใต้ /apply (ชื่อหน้า + ปุ่มเปลี่ยนหน้า)
 * - ทำหน้าจริงตาม Figma "05 Screens" (node 48:613 / 48:614) เป็นไฟล์ของแต่ละหน้าเอง แล้วลบ export ที่ไม่ใช้ออกจากไฟล์นี้
 * - ทำแล้ว: S02 (PrepareScreen.tsx) · S03 (GeneralStep.tsx) · S09 (OtherStep.tsx)
 * - ลบไฟล์นี้ทิ้งเมื่อทำหน้าจริงครบ (Prompt 2 และ 4)
 * - ห้ามหน้าจริง import อะไรจากไฟล์นี้
 */
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import type { ApplyStepSlug } from "@/types/application";
import { content } from "@/lib/content";
import { getCurrentApplicationId } from "@/lib/storage/current-application";
import { messages } from "@/lib/validation/messages";
import { getApplication, isApiError, submitApplication } from "@/api";
import { Alert, Skeleton, useToast } from "@/components/ui";
import { FooterActionBar, FormSheet } from "@/components/form";
import { PageContainer } from "@/components/layouts";
import { APPLY_ROUTES, stepHref } from "../_lib/routes";
import { APPLY_STEPS } from "../_lib/steps";
import { ApplyStepper } from "./ApplyHeader";
import { useApplyPage } from "./ApplyProvider";
import { StepForm } from "./StepForm";

/** ชื่อชั่วคราวของหน้าที่ไม่ใช่ขั้นฟอร์ม (TODO(figma): เปลี่ยนเป็นข้อความจริง) */
const PAGE_NAMES = {
  review: "S10 · ตรวจสอบข้อมูล",
  payment: "S11 · ชำระค่าสมัคร",
  agreement: "S12 · มอบตัวนักเรียน",
  done: "S13 · ส่งใบสมัครเรียบร้อย",
} as const;

function Placeholder({
  title,
  stepper,
  footer,
  children,
}: {
  title: string;
  stepper?: boolean;
  footer?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <FormSheet
      header={stepper ? <ApplyStepper current={APPLY_STEPS.length} /> : undefined}
      title={title}
      footer={footer}
    >
      <div className="pb-6">
        <p className="text-text-muted">ยังไม่มีเนื้อหา (รอทำ UI ตาม Figma)</p>
        {children}
      </div>
    </FormSheet>
  );
}

/* ---------- S04–S05 ---------- */

export function StepScreen({ slug }: { slug: ApplyStepSlug }) {
  return (
    <StepForm slug={slug}>
      <p className="pb-6 text-text-muted">ยังไม่มีเนื้อหา (รอทำ UI ตาม Figma)</p>
    </StepForm>
  );
}

/* ---------- S10 ---------- */

export function ReviewScreen() {
  const { form, draftStatus, markSubmitted } = useApplyPage("review");
  const router = useRouter();
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  const lastStep = APPLY_STEPS[APPLY_STEPS.length - 1];

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!(await form.trigger(undefined, { shouldFocus: true }))) return;
    setSubmitting(true);
    try {
      const { id } = await submitApplication(form.getValues());
      markSubmitted(id);
      router.push(APPLY_ROUTES.payment);
    } catch (err) {
      toast.show({ type: "error", message: isApiError(err) ? err.message : messages.apiServer });
      setSubmitting(false);
    }
  };

  return (
    <PageContainer>
      <form onSubmit={onSubmit} noValidate>
        <Placeholder
          title={PAGE_NAMES.review}
          stepper
          footer={
            <FooterActionBar
              backHref={stepHref(lastStep.slug)}
              nextType="submit"
              nextLabel={content.actions.save}
              nextLoading={submitting}
              draftStatus={submitting ? "idle" : draftStatus}
            />
          }
        />
      </form>
    </PageContainer>
  );
}

/* ---------- S11 / S12 ---------- */

export function PaymentScreen() {
  useApplyPage("payment");
  return (
    <PageContainer>
      <Placeholder
        title={PAGE_NAMES.payment}
        footer={<FooterActionBar nextHref={APPLY_ROUTES.agreement} nextLabel={content.actions.save} />}
      />
    </PageContainer>
  );
}

export function AgreementScreen() {
  useApplyPage("agreement");
  return (
    <PageContainer>
      <Placeholder
        title={PAGE_NAMES.agreement}
        footer={
          <FooterActionBar backHref={APPLY_ROUTES.payment} nextHref={APPLY_ROUTES.done} nextLabel={content.actions.save} />
        }
      />
    </PageContainer>
  );
}

/* ---------- S13 ---------- */

type DoneState = { status: "loading" } | { status: "ok"; no: string } | { status: "error"; message: string };

export function DoneScreen() {
  const { finishApplication } = useApplyPage("done");
  const [state, setState] = useState<DoneState>({ status: "loading" });

  useEffect(() => {
    const id = getCurrentApplicationId();
    if (!id) return; // ตัวกันข้ามหน้าของ provider พาไป /apply
    let cancelled = false;
    getApplication(id)
      .then(
        (app) => !cancelled && setState({ status: "ok", no: app.no }),
        (err: unknown) =>
          !cancelled && setState({ status: "error", message: isApiError(err) ? err.message : messages.apiServer }),
      )
      // ถึงหน้า done แล้ว = ครบทุกขั้น: ล้าง applicationId (หลังตัวกันข้ามหน้าเช็กผ่านแล้ว)
      .finally(finishApplication);
    return () => {
      cancelled = true;
    };
  }, [finishApplication]);

  return (
    <PageContainer>
      <Placeholder title={PAGE_NAMES.done} footer={<FooterActionBar nextHref="/" nextLabel="กลับหน้าหลัก" />}>
        {state.status === "loading" && <Skeleton className="mt-4 w-48" />}
        {state.status === "ok" && <p className="mt-4 text-body-medium text-text">เลขใบสมัคร {state.no}</p>}
        {state.status === "error" && (
          <Alert type="error" className="mt-4">
            {state.message}
          </Alert>
        )}
      </Placeholder>
    </PageContainer>
  );
}
