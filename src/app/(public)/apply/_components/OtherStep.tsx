"use client";

import { Controller, useFormState } from "react-hook-form";
import type { StudentType, TuitionReimbursement } from "@/types/application";
import { content } from "@/lib/content";
import { Alert, RadioGroup } from "@/components/ui";
import { FormRow } from "@/components/form";
import { useApply } from "./ApplyProvider";

const TUITION_OPTIONS: { value: TuitionReimbursement; label: string }[] = [
  { value: "eligible", label: "เบิกได้" },
  { value: "ineligible", label: "เบิกไม่ได้" },
];

const STUDENT_TYPE_OPTIONS: { value: StudentType; label: string }[] = [
  { value: "day", label: "นักเรียนไป-กลับ" },
  { value: "boarding", label: "นักเรียนประจำ" },
];

const { other } = content.apply;

/** S09 ขั้นที่ 4 ข้อมูลอื่นๆ (Figma 68:5399) */
export function OtherStep() {
  const { form } = useApply();
  const { control } = form;
  const { errors } = useFormState({ control, name: ["other.tuitionReimbursement", "other.studentType"] });

  return (
    <>
      <FormRow label="การเบิกค่าเล่าเรียน" required error={errors.other?.tuitionReimbursement?.message}>
        {(p) => (
          <Controller
            control={control}
            name="other.tuitionReimbursement"
            render={({ field }) => (
              <RadioGroup
                {...p}
                ref={field.ref}
                name={field.name}
                variant="boxed"
                options={TUITION_OPTIONS}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          />
        )}
      </FormRow>

      <FormRow label="ประเภทนักเรียน" required error={errors.other?.studentType?.message} divider={false}>
        {(p) => (
          <Controller
            control={control}
            name="other.studentType"
            render={({ field }) => (
              <RadioGroup
                {...p}
                ref={field.ref}
                name={field.name}
                variant="boxed"
                options={STUDENT_TYPE_OPTIONS}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          />
        )}
      </FormRow>

      <div className="pt-6 pb-8">
        <Alert type="warning" title={other.reviewAlertTitle}>
          {other.reviewAlertText}
        </Alert>
      </div>
    </>
  );
}
