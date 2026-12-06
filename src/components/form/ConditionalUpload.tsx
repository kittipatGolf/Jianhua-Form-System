"use client";

import type { ReactNode } from "react";
import {
  useController,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { FileUpload, RadioGroup } from "@/components/ui";
import { Field } from "./Field";

export type ConditionalUploadProps<T extends FieldValues> = {
  /** control จาก useForm() */
  control: Control<T>;
  /** ฟิลด์คำตอบ ใช่/ไม่ (ค่า "yes" | "no") */
  name: FieldPath<T>;
  /** ฟิลด์ไฟล์ (ถูกล้างเมื่อเปลี่ยนเป็น "ไม่") */
  fileName: FieldPath<T>;
  /** คำถาม เช่น "มีเอกสารเปลี่ยนชื่อ-นามสกุลหรือไม่" */
  label: ReactNode;
  /** ป้ายของช่องแนบไฟล์ เช่น "สำเนาใบเปลี่ยนชื่อ" */
  uploadLabel: ReactNode;
  required?: boolean;
  helper?: ReactNode;
  yesLabel?: string;
  noLabel?: string;
  /** ชนิดไฟล์ (ตั้งต้นตาม FileUpload: .jpg,.jpeg,.png,.pdf) */
  accept?: string;
  /** ขนาดไฟล์สูงสุด (MB) ตั้งต้น 5 */
  maxSizeMB?: number;
  id?: string;
  className?: string;
};

/**
 * คำถาม ใช่/ไม่ → ตอบ "ใช่" แล้วแสดง FileUpload
 * ตรวจใน zod ด้วย refineConditionalFile(name, fileName)
 */
export function ConditionalUpload<T extends FieldValues>({
  control,
  name,
  fileName,
  label,
  uploadLabel,
  required = true,
  helper,
  yesLabel = "ใช่",
  noLabel = "ไม่ใช่",
  accept,
  maxSizeMB,
  id,
  className,
}: ConditionalUploadProps<T>) {
  const answer = useController({ control, name });
  const file = useController({ control, name: fileName });
  const value = (answer.field.value as string | undefined) ?? "";

  return (
    <div className={className}>
      <Field
        label={label}
        required={required}
        helper={helper}
        error={answer.fieldState.error?.message}
        id={id}
      >
        {(p) => (
          <RadioGroup
            {...p}
            ref={answer.field.ref}
            name={answer.field.name}
            options={[
              { value: "yes", label: yesLabel },
              { value: "no", label: noLabel },
            ]}
            value={value}
            onChange={(next) => {
              answer.field.onChange(next);
              if (next !== "yes") file.field.onChange(null);
            }}
            onBlur={answer.field.onBlur}
          />
        )}
      </Field>
      {value === "yes" && (
        <Field
          label={uploadLabel}
          required
          error={file.fieldState.error?.message}
          className="mt-4"
        >
          {(p) => (
            <FileUpload
              {...p}
              ref={file.field.ref}
              value={file.field.value ?? null}
              onChange={file.field.onChange}
              onBlur={file.field.onBlur}
              accept={accept}
              maxSizeMB={maxSizeMB}
            />
          )}
        </Field>
      )}
    </div>
  );
}
