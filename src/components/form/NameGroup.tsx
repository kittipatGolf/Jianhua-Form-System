"use client";

import type { ReactNode } from "react";
import {
  useController,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { ErrorText, Input, Select } from "@/components/ui";
import { cx } from "@/lib/cx";
import { OTHER_VALUE, prefixOptions, type PrefixSet } from "@/lib/data/prefixes";
import { Field } from "./Field";

export type NameGroupProps<T extends FieldValues> = {
  /** control จาก useForm() */
  control: Control<T>;
  /**
   * path ของ object ชื่อ เช่น "student" → ใช้ฟิลด์
   * student.prefix · student.prefixOther · student.firstName · student.lastName
   * (ค่าเริ่มต้นใช้ emptyName() และตรวจด้วย nameGroupSchema() จาก "@/lib/validation/schemas")
   */
  name: FieldPath<T>;
  /**
   * ชุดคำนำหน้า: student เด็กชาย·เด็กหญิง·นาย·นางสาว · father นาย·อื่นๆ
   * mother นาง·นางสาว·อื่นๆ · guardian นาย·นาง·นางสาว·อื่นๆ
   */
  prefixSet: PrefixSet;
  /** หัวข้อของกลุ่ม (แสดงเป็น legend) เช่น "ชื่อ-นามสกุลบิดา" */
  legend?: ReactNode;
  /** บังคับกรอก (ตั้งต้น true) */
  required?: boolean;
  /** ป้ายของแต่ละช่อง */
  labels?: { prefix?: string; firstName?: string; lastName?: string };
  /** prefix ของ id (ไม่ส่งใช้ name) */
  id?: string;
  className?: string;
};

/**
 * คำนำหน้า + ชื่อ + นามสกุล (3 คอลัมน์บน desktop)
 * เลือกคำนำหน้า "อื่นๆ (ระบุ)" แล้วแสดงช่องระบุใต้ Select · เปลี่ยนกลับแล้วล้างช่องระบุ
 */
export function NameGroup<T extends FieldValues>({
  control,
  name,
  prefixSet,
  legend,
  required = true,
  labels,
  id,
  className,
}: NameGroupProps<T>) {
  const path = (key: string) => `${name}.${key}` as FieldPath<T>;
  const prefix = useController({ control, name: path("prefix") });
  const prefixOther = useController({ control, name: path("prefixOther") });
  const firstName = useController({ control, name: path("firstName") });
  const lastName = useController({ control, name: path("lastName") });

  const baseId = (id ?? name).replace(/\./g, "-");
  const prefixValue = (prefix.field.value as string | undefined) ?? "";
  const otherError = prefixOther.fieldState.error?.message;
  const otherErrorId = otherError ? `${baseId}-prefix-other-error` : undefined;

  const grid = (
    <div className="grid gap-x-gutter gap-y-4 md:grid-cols-3">
      <Field
        id={`${baseId}-prefix`}
        label={labels?.prefix ?? "คำนำหน้า"}
        required={required}
        error={prefix.fieldState.error?.message}
      >
        {(p) => (
          <>
            <Select
              {...p}
              ref={prefix.field.ref}
              name={prefix.field.name}
              options={prefixOptions(prefixSet)}
              value={prefixValue}
              onChange={(v) => {
                prefix.field.onChange(v);
                if (v !== OTHER_VALUE) prefixOther.field.onChange("");
              }}
              onBlur={prefix.field.onBlur}
            />
            {prefixValue === OTHER_VALUE && (
              <div className="mt-2 flex flex-col gap-1">
                <Input
                  ref={prefixOther.field.ref}
                  name={prefixOther.field.name}
                  value={(prefixOther.field.value as string | undefined) ?? ""}
                  onChange={prefixOther.field.onChange}
                  onBlur={prefixOther.field.onBlur}
                  id={`${baseId}-prefix-other`}
                  aria-label="ระบุคำนำหน้า"
                  aria-required
                  aria-invalid={otherError ? true : undefined}
                  aria-describedby={otherErrorId}
                  placeholder="ระบุคำนำหน้า"
                />
                {otherError && <ErrorText id={otherErrorId}>{otherError}</ErrorText>}
              </div>
            )}
          </>
        )}
      </Field>
      <Field
        id={`${baseId}-first-name`}
        label={labels?.firstName ?? "ชื่อ"}
        required={required}
        error={firstName.fieldState.error?.message}
      >
        {(p) => (
          <Input
            {...p}
            ref={firstName.field.ref}
            name={firstName.field.name}
            value={(firstName.field.value as string | undefined) ?? ""}
            onChange={firstName.field.onChange}
            onBlur={firstName.field.onBlur}
            autoComplete="given-name"
          />
        )}
      </Field>
      <Field
        id={`${baseId}-last-name`}
        label={labels?.lastName ?? "นามสกุล"}
        required={required}
        error={lastName.fieldState.error?.message}
      >
        {(p) => (
          <Input
            {...p}
            ref={lastName.field.ref}
            name={lastName.field.name}
            value={(lastName.field.value as string | undefined) ?? ""}
            onChange={lastName.field.onChange}
            onBlur={lastName.field.onBlur}
            autoComplete="family-name"
          />
        )}
      </Field>
    </div>
  );

  if (!legend) return <div className={className}>{grid}</div>;
  return (
    <fieldset className={cx("flex min-w-0 flex-col gap-3", className)}>
      <legend className="mb-3 text-body-medium text-text">{legend}</legend>
      {grid}
    </fieldset>
  );
}
