"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { FileRef } from "@/types/application";
import { content } from "@/lib/content";
import { isFileRef } from "@/lib/file";
import { getCurrentApplicationId } from "@/lib/storage/current-application";
import { errorMessage, submitSlip } from "@/api";
import { Alert, useToast } from "@/components/ui";
import { BankAccountCard, Field, FooterActionBar, FormSheet, UploadController } from "@/components/form";
import { PageContainer } from "@/components/layouts";
import { APPLY_ROUTES } from "../_lib/routes";
import { useApplyPage } from "./ApplyProvider";

const { payment } = content.apply;

/**
 * S11 ชำระค่าสมัคร (Figma 68:5962 · แนบสลิปแล้ว 71:4445)
 * แนบสลิป (อัปโหลดทันที) → ปุ่มบันทึกกดได้ → submitSlip → หน้ามอบตัว
 * ไม่มี applicationId: ตัวกันข้ามหน้าใน ApplyProvider พาไป /apply
 */
export function PaymentScreen() {
  useApplyPage("payment");
  const router = useRouter();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const { control, getValues } = useForm<{ slip: FileRef | null }>({ defaultValues: { slip: null } });
  const slip = useWatch({ control, name: "slip" });
  const uploaded = isFileRef(slip);

  const save = async () => {
    const applicationId = getCurrentApplicationId();
    const value = getValues("slip");
    if (saving || !applicationId || !isFileRef(value)) return;
    setSaving(true);
    try {
      await submitSlip(applicationId, value);
      router.push(APPLY_ROUTES.agreement);
    } catch (err) {
      toast.show({ type: "error", message: errorMessage(err) });
      setSaving(false);
    }
  };

  return (
    <PageContainer>
      <FormSheet
        footer={
          <FooterActionBar
            onNext={save}
            nextLabel={content.actions.save}
            nextLoading={saving}
            nextDisabled={!uploaded}
          />
        }
      >
        <div className="flex flex-col gap-6 pb-6">
          <Alert type="info">{payment.refundNote}</Alert>
          <BankAccountCard layout="row" />
          <Field label={payment.slipLabel} required>
            {(p) => <UploadController {...p} control={control} name="slip" />}
          </Field>
        </div>
      </FormSheet>
    </PageContainer>
  );
}
