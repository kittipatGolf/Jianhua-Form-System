"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import type { SignatureValue } from "@/types/application";
import { content } from "@/lib/content";
import { todayISO } from "@/lib/date-th";
import { focusFirstInvalidWhenReady } from "@/lib/focus";
import { formatPersonName } from "@/lib/name";
import { getCurrentApplicationId } from "@/lib/storage/current-application";
import { dateSchema, emptyName, nameGroupSchema, signatureSchema } from "@/lib/validation/schemas";
import { errorMessage, getApplication, submitAgreement } from "@/api";
import { Alert, DatePicker, Panel, useToast } from "@/components/ui";
import { FooterActionBar, FormRow, FormSheet, NameGroup, SignatureField } from "@/components/form";
import { PageContainer } from "@/components/layouts";
import { APPLY_ROUTES } from "../_lib/routes";
import { useApplyPage } from "./ApplyProvider";

const { agreement, reviewAlert } = content.apply;

const agreementSchema = z.object({
  guardianName: nameGroupSchema(),
  signature: signatureSchema(),
  date: dateSchema(),
});

type AgreementValues = z.input<typeof agreementSchema>;

/**
 * S12 แบบฟอร์มมอบตัว (Figma 68:6443)
 * ชื่อผู้ปกครองเติมจากข้อมูลที่บันทึกแล้ว (S05) · วันที่ตั้งต้นเป็นวันนี้ · บันทึก → submitAgreement → หน้าเสร็จเรียบร้อย
 */
export function AgreementScreen() {
  useApplyPage("agreement");
  const router = useRouter();
  const toast = useToast();
  const [saving, setSaving] = useState(false);

  const form = useForm<AgreementValues>({
    resolver: zodResolver(agreementSchema),
    mode: "onTouched",
    shouldFocusError: false,
    defaultValues: { guardianName: emptyName(), signature: null, date: "" },
  });
  const { control, formState, getValues, setValue } = form;

  // วันที่ = วันนี้ (ตั้งหลัง mount เพื่อให้ HTML ฝั่ง server กับ browser ตรงกัน)
  useEffect(() => {
    if (!getValues("date")) setValue("date", todayISO());
  }, [getValues, setValue]);

  // ชื่อผู้ปกครองจากใบสมัครที่บันทึกแล้ว (เติมเฉพาะตอนยังไม่ได้พิมพ์เอง)
  useEffect(() => {
    const applicationId = getCurrentApplicationId();
    if (!applicationId) return;
    let cancelled = false;
    getApplication(applicationId).then(
      (app) => {
        if (cancelled || getValues("guardianName.firstName")) return;
        setValue("guardianName", { ...emptyName(), ...app.form.family.guardian.name });
      },
      () => {}, // โหลดไม่ได้: ให้กรอกเอง
    );
    return () => {
      cancelled = true;
    };
  }, [getValues, setValue]);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    const formEl = e.currentTarget;
    return form.handleSubmit(
      async (values) => {
        const applicationId = getCurrentApplicationId();
        if (saving || !applicationId || !values.signature) return;
        setSaving(true);
        try {
          await submitAgreement(applicationId, {
            guardianName: formatPersonName(values.guardianName),
            signature: values.signature as SignatureValue,
            date: values.date,
          });
          router.push(APPLY_ROUTES.done);
        } catch (err) {
          toast.show({ type: "error", message: errorMessage(err) });
          setSaving(false);
        }
      },
      () => focusFirstInvalidWhenReady(formEl),
    )(e);
  };

  return (
    <PageContainer>
      <form onSubmit={onSubmit} noValidate>
        <FormSheet
          footer={
            <FooterActionBar
              backHref={APPLY_ROUTES.payment}
              nextType="submit"
              nextLabel={content.actions.save}
              nextLoading={saving}
            />
          }
        >
          <div className="flex flex-col pb-6">
            <Alert type="warning" title={reviewAlert.title} className="mb-2">
              {reviewAlert.text}
            </Alert>

            <FormRow label={agreement.guardianLabel} required group>
              <NameGroup control={control} name="guardianName" prefixSet="guardian" />
            </FormRow>

            <Panel className="my-4">{agreement.statement}</Panel>

            <FormRow label={agreement.signatureLabel} required error={formState.errors.signature?.message}>
              {(p) => (
                <Controller
                  control={control}
                  name="signature"
                  render={({ field }) => (
                    <SignatureField
                      {...p}
                      ref={field.ref}
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                    />
                  )}
                />
              )}
            </FormRow>

            <FormRow label={agreement.dateLabel} required error={formState.errors.date?.message} divider={false}>
              {(p) => (
                <Controller
                  control={control}
                  name="date"
                  render={({ field }) => (
                    <DatePicker
                      {...p}
                      ref={field.ref}
                      name={field.name}
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                    />
                  )}
                />
              )}
            </FormRow>
          </div>
        </FormSheet>
      </form>
    </PageContainer>
  );
}
