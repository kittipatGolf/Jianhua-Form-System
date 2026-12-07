"use client";

import type { ReactNode } from "react";
import {
  useController,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import {
  ErrorText,
  Input,
  RadioGroup,
  Select,
  type RadioOption,
  type RadioVariant,
  type SelectOption,
} from "@/components/ui";
import { OTHER_LABEL, OTHER_VALUE } from "@/lib/data/prefixes";
import { Field, type FieldProps, type FieldWidth } from "./Field";
import { FormRow } from "./FormRow";

type WithOtherBaseProps<T extends FieldValues> = {
  /** control จาก useForm() */
  control: Control<T>;
  /** ฟิลด์ของตัวเลือก เช่น "religion" */
  name: FieldPath<T>;
  /** ฟิลด์ของช่องระบุ เช่น "religionOther" (ถูกล้างเมื่อเปลี่ยนไปเลือกค่าอื่น) */
  otherName: FieldPath<T>;
  /** ป้ายชื่อ */
  label: ReactNode;
  /** true = แสดง * · "optional" = แสดง "(ถ้ามี)" */
  required?: boolean | "optional";
  helper?: ReactNode;
  /** placeholder ของช่องระบุ (ตั้งต้น "โปรดระบุ") */
  otherPlaceholder?: string;
  /** ข้อความตัวเลือกอื่นๆ (ตั้งต้น "อื่นๆ (ระบุ)") value คงที่เป็น "other" เสมอ */
  otherLabel?: string;
  width?: FieldWidth;
  /** ตำแหน่งป้าย: "top" = Field ป้ายบน (ตั้งต้น) · "side" = FormRow ป้ายซ้าย (width ไม่มีผล) */
  labelPosition?: "top" | "side";
  /** เรียกหลังผู้ใช้เลือกตัวเลือก (เช่น เติมค่าช่องอื่นให้อัตโนมัติ) */
  onValueChange?: (value: string) => void;
  id?: string;
  className?: string;
};

/** ป้ายบน (Field) หรือป้ายซ้าย (FormRow) */
function LabelledControl({ side, width, ...props }: FieldProps & { side: boolean }) {
  return side ? <FormRow {...props} /> : <Field {...props} width={width} />;
}

/** state ร่วมของตัวเลือก + ช่องระบุ: เปลี่ยนไปค่าอื่นแล้วล้างช่องระบุ */
function useWithOther<T extends FieldValues>(
  control: Control<T>,
  name: FieldPath<T>,
  otherName: FieldPath<T>,
  onValueChange?: (value: string) => void,
) {
  const main = useController({ control, name });
  const other = useController({ control, name: otherName });
  const value = (main.field.value as string | undefined) ?? "";
  const change = (next: string) => {
    main.field.onChange(next);
    if (next !== OTHER_VALUE) other.field.onChange("");
    onValueChange?.(next);
  };
  return { main, other, value, change, isOther: value === OTHER_VALUE };
}

/** ช่องระบุที่แสดงใต้ตัวเลือกเมื่อเลือก "อื่นๆ" */
function OtherInput({
  id,
  field,
  error,
  label,
  placeholder,
}: {
  id: string;
  field: ReturnType<typeof useController>["field"];
  error?: string;
  label: ReactNode;
  placeholder: string;
}) {
  const errorId = error ? `${id}-other-error` : undefined;
  const { ref, name, value, onChange, onBlur } = field;
  return (
    <div className="mt-2 flex flex-col gap-1">
      <Input
        ref={ref}
        name={name}
        value={(value as string | undefined) ?? ""}
        onChange={onChange}
        onBlur={onBlur}
        id={`${id}-other`}
        aria-label={typeof label === "string" ? `ระบุ${label}` : "ระบุ"}
        aria-invalid={error ? true : undefined}
        aria-required
        aria-describedby={errorId}
        placeholder={placeholder}
      />
      {error && <ErrorText id={errorId}>{error}</ErrorText>}
    </div>
  );
}

export type SelectWithOtherProps<T extends FieldValues> = WithOtherBaseProps<T> & {
  /** ตัวเลือก (ไม่ต้องใส่ "อื่นๆ" เพิ่มเองจะต่อท้ายให้) */
  options: readonly SelectOption[];
  /** มีช่องค้นหา: ใช้กับ เชื้อชาติ สัญชาติ ศาสนา จังหวัด */
  searchable?: boolean;
  placeholder?: string;
};

/**
 * Select ที่มีตัวเลือก "อื่นๆ (ระบุ)" ต่อท้าย เลือกแล้วแสดงช่องกรอกใต้ Select
 * เก็บค่าแยก 2 ฟิลด์ (name + otherName) ตรวจด้วย refineOther() ใน zod
 */
export function SelectWithOther<T extends FieldValues>({
  control,
  name,
  otherName,
  label,
  required,
  helper,
  options,
  searchable,
  placeholder,
  otherPlaceholder = "โปรดระบุ",
  otherLabel = OTHER_LABEL,
  width,
  labelPosition = "top",
  onValueChange,
  id,
  className,
}: SelectWithOtherProps<T>) {
  const { main, other, value, change, isOther } = useWithOther(control, name, otherName, onValueChange);
  const allOptions = [...options, { value: OTHER_VALUE, label: otherLabel }];

  return (
    <LabelledControl
      side={labelPosition === "side"}
      label={label}
      required={required}
      helper={helper}
      error={main.fieldState.error?.message}
      width={width}
      id={id}
      className={className}
    >
      {(p) => (
        <>
          <Select
            {...p}
            ref={main.field.ref}
            name={main.field.name}
            options={allOptions}
            value={value}
            onChange={change}
            onBlur={main.field.onBlur}
            searchable={searchable}
            placeholder={placeholder}
          />
          {isOther && (
            <OtherInput
              id={p.id}
              field={other.field as ReturnType<typeof useController>["field"]}
              error={other.fieldState.error?.message}
              label={label}
              placeholder={otherPlaceholder}
            />
          )}
        </>
      )}
    </LabelledControl>
  );
}

export type RadioWithOtherProps<T extends FieldValues> = WithOtherBaseProps<T> & {
  /** ตัวเลือก (ไม่ต้องใส่ "อื่นๆ" เพิ่มเองจะต่อท้ายให้) */
  options: readonly RadioOption[];
  layout?: "inline" | "stacked";
  /** หน้าตาของตัวเลือก (ตั้งต้น "plain") */
  variant?: RadioVariant;
};

/** RadioGroup ที่มีตัวเลือก "อื่นๆ (ระบุ)" ต่อท้าย (แพทเทิร์นเดียวกับ SelectWithOther) */
export function RadioWithOther<T extends FieldValues>({
  control,
  name,
  otherName,
  label,
  required,
  helper,
  options,
  layout,
  variant,
  otherPlaceholder = "โปรดระบุ",
  otherLabel = OTHER_LABEL,
  width,
  labelPosition = "top",
  onValueChange,
  id,
  className,
}: RadioWithOtherProps<T>) {
  const { main, other, value, change, isOther } = useWithOther(control, name, otherName, onValueChange);
  const allOptions = [...options, { value: OTHER_VALUE, label: otherLabel }];

  return (
    <LabelledControl
      side={labelPosition === "side"}
      label={label}
      required={required}
      helper={helper}
      error={main.fieldState.error?.message}
      width={width}
      id={id}
      className={className}
    >
      {(p) => (
        <>
          <RadioGroup
            {...p}
            ref={main.field.ref}
            name={main.field.name}
            options={allOptions}
            layout={layout}
            variant={variant}
            value={value}
            onChange={change}
            onBlur={main.field.onBlur}
          />
          {isOther && (
            <OtherInput
              id={p.id}
              field={other.field as ReturnType<typeof useController>["field"]}
              error={other.fieldState.error?.message}
              label={label}
              placeholder={otherPlaceholder}
            />
          )}
        </>
      )}
    </LabelledControl>
  );
}
