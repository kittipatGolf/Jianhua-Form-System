"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useWatch } from "react-hook-form";
import { toApplicationPayload } from "@/lib/application-payload";
import { content } from "@/lib/content";
import { errorMessage, submitApplication } from "@/api";
import { Alert, ConfirmModal, useToast } from "@/components/ui";
import { FooterActionBar, FormSheet } from "@/components/form";
import { PageContainer } from "@/components/layouts";
import { getFirstInvalidStep } from "../_lib/guard";
import { APPLY_ROUTES, stepHref } from "../_lib/routes";
import { APPLY_STEPS } from "../_lib/steps";
import { ApplyStepper } from "./ApplyHeader";
import { useApplyPage } from "./ApplyProvider";
import { ReviewSummary } from "./ReviewSummary";

const { review, reviewAlert } = content.apply;

/**
 * S10 ตรวจสอบข้อมูลก่อนบันทึก (Figma 68:5796 · popup 144:15235)
 * บันทึกข้อมูล → ตรวจทั้งฟอร์ม (ไม่ครบพาไปขั้นนั้น) → ยืนยัน → submitApplication
 * สำเร็จ: ลบร่าง จำ applicationId (sessionStorage) แล้วไปหน้าชำระเงิน · ล้มเหลว: Toast และข้อมูลยังอยู่
 */
export function ReviewScreen() {
  const { form, draftStatus, markSubmitted } = useApplyPage("review");
  const router = useRouter();
  const toast = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // ติดตามค่าทั้งฟอร์ม (เช่น กรอกต่อจากร่างแล้วค่าเปลี่ยน) แล้วสรุปจากค่าล่าสุด
  useWatch({ control: form.control });
  const summary = toApplicationPayload(form.getValues());
  const lastStep = APPLY_STEPS[APPLY_STEPS.length - 1];

  const onSave = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const invalid = getFirstInvalidStep(form.getValues());
    if (invalid) {
      // ตั้ง error ทุกช่องไว้ก่อน (schema ของหน้านี้ตรวจทั้งฟอร์ม) แล้วพาไปขั้นที่ยังไม่ครบ
      await form.trigger();
      const label = APPLY_STEPS.find((s) => s.slug === invalid)?.label ?? "";
      toast.show({ type: "error", message: review.incomplete(label) });
      router.push(stepHref(invalid));
      return;
    }
    setConfirmOpen(true);
  };

  const confirm = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const { id } = await submitApplication(form.getValues());
      markSubmitted(id);
      setConfirmOpen(false);
      router.push(APPLY_ROUTES.payment);
    } catch (err) {
      toast.show({ type: "error", message: errorMessage(err) });
      setSubmitting(false);
      setConfirmOpen(false);
    }
  };

  return (
    <PageContainer>
      <form onSubmit={onSave} noValidate>
        <FormSheet
          header={<ApplyStepper current={APPLY_STEPS.length} />}
          title={review.title}
          description={review.description}
          footer={
            <FooterActionBar
              backHref={stepHref(lastStep.slug)}
              nextType="submit"
              nextLabel={content.actions.save}
              nextLoading={submitting}
              draftStatus={submitting ? "idle" : draftStatus}
            />
          }
        >
          <div className="flex flex-col gap-2 pt-2 pb-4">
            <Alert type="warning" title={reviewAlert.title}>
              {reviewAlert.text}
            </Alert>
            <ReviewSummary data={summary} />
          </div>
        </FormSheet>
      </form>

      <ConfirmModal
        open={confirmOpen}
        title={review.confirmTitle}
        description={review.confirmText}
        confirmLabel={content.actions.save}
        cancelLabel={review.confirmCancel}
        loading={submitting}
        onConfirm={confirm}
        onCancel={() => setConfirmOpen(false)}
      />
    </PageContainer>
  );
}
