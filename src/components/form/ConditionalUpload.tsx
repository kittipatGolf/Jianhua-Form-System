"use client";

import type { ReactNode } from "react";
import {
  useController,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { RadioGroup, type RadioVariant } from "@/components/ui";
import { Field } from "./Field";
import { FormRow } from "./FormRow";
import { UploadController } from "./UploadController";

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
  /** ตำแหน่งป้าย: "top" = Field ป้ายบน (ตั้งต้น) · "side" = FormRow ป้ายซ้าย (คำถามและช่องแนบไฟล์เป็นคนละแถว) */
  labelPosition?: "top" | "side";
  /** หน้าตาของตัวเลือก (ตั้งต้น "plain") */
  variant?: RadioVariant;
  id?: string;
  className?: string;
};

/**
 * คำถาม ใช่/ไม่ → ตอบ "ใช่" แล้วแสดงช่องแนบไฟล์ (เปลี่ยนเป็น "ไม่" แล้วล้างไฟล์)
 * ใต้ <FileUploadProvider> ไฟล์ถูกอัปโหลดทันทีและเก็บ FileRef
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
  labelPosition = "top",
  variant,
  id,
  className,
}: ConditionalUploadProps<T>) {
  const answer = useController({ control, name });
  const file = useController({ control, name: fileName });
  const value = (answer.field.value as string | undefined) ?? "";
  const side = labelPosition === "side";
  const Row = side ? FormRow : Field;
  const showUpload = value === "yes";

  return (
    <div className={className}>
      <Row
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
            variant={variant}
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
      </Row>
      {showUpload && (
        <Row
          label={uploadLabel}
          required
          error={file.fieldState.error?.message}
          className={side ? undefined : "mt-4"}
        >
          {(p) => (
            <UploadController {...p} control={control} name={fileName} accept={accept} maxSizeMB={maxSizeMB} />
          )}
        </Row>
      )}
    </div>
  );
}
