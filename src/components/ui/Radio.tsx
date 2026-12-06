"use client";

import {
  forwardRef,
  useId,
  type AriaAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { cx } from "@/lib/cx";
import { ErrorText } from "./HelperText";

export type RadioVariant = "plain" | "boxed";

export type RadioProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  /** ข้อความของตัวเลือก */
  label: ReactNode;
  /**
   * "plain" = วงกลม + ข้อความ (ตั้งต้น)
   * "boxed" = อยู่ในกรอบ ตัวที่เลือกพื้น primary-subtle เส้น primary (Figma "Radio" node 51:333)
   */
  variant?: RadioVariant;
};

const VARIANT_CLASS: Record<RadioVariant, string> = {
  plain: "gap-2",
  boxed: cx(
    "gap-2.5 rounded-input border border-border-field bg-surface py-2 ps-3.5 pe-4.5",
    "has-checked:border-strong has-checked:border-primary has-checked:bg-primary-subtle",
    "has-aria-invalid:border-danger has-disabled:border-border has-disabled:bg-surface-muted",
  ),
};

/** ปุ่มเลือก 1 ตัว (input type="radio") พื้นที่กดสูงอย่างน้อย 44px ใช้ผ่าน RadioGroup เป็นหลัก */
export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(
  { label, variant = "plain", className, ...rest },
  ref,
) {
  return (
    <label
      className={cx(
        "inline-flex min-h-touch cursor-pointer items-center text-body text-text",
        "has-disabled:cursor-not-allowed has-disabled:text-text-muted",
        VARIANT_CLASS[variant],
        className,
      )}
    >
      <span className="relative grid shrink-0 place-items-center">
        <input
          {...rest}
          ref={ref}
          type="radio"
          className={cx(
            "peer focus-ring size-5 cursor-[inherit] appearance-none rounded-pill border-2 border-border-field bg-surface",
            "checked:border-primary aria-invalid:border-danger",
            "disabled:border-border disabled:bg-surface-muted",
          )}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute size-2.5 rounded-pill bg-primary opacity-0 peer-checked:opacity-100 peer-disabled:bg-text-muted"
        />
      </span>
      <span>{label}</span>
    </label>
  );
});

export type RadioOption = { value: string; label: ReactNode; disabled?: boolean };

export type RadioGroupProps = Pick<
  AriaAttributes,
  "aria-describedby" | "aria-labelledby" | "aria-label" | "aria-invalid" | "aria-required"
> & {
  /** ตัวเลือก */
  options: readonly RadioOption[];
  /**
   * "inline" = เรียงแนวนอน (บนจอ < 768px จะเปลี่ยนเป็นแนวตั้งอัตโนมัติ) · "stacked" = แนวตั้งเสมอ
   * ตั้งต้น "inline"
   */
  layout?: "inline" | "stacked";
  /** หน้าตาของตัวเลือก (ตั้งต้น "plain") ดู RadioProps.variant */
  variant?: RadioVariant;
  /** ชื่อกลุ่ม (ถ้าไม่ส่งจะสร้างให้) */
  name?: string;
  /** ค่าที่เลือก (controlled) */
  value?: string;
  /** ค่าเริ่มต้น (uncontrolled) */
  defaultValue?: string;
  /** ส่ง value ของตัวเลือกที่เลือก */
  onChange?: (value: string) => void;
  /** เรียกเมื่อโฟกัสออกจากทั้งกลุ่ม */
  onBlur?: () => void;
  /** true = สถานะ error · string = แสดงข้อความ error ใต้กลุ่ม */
  error?: boolean | string;
  disabled?: boolean;
  /** id ของกลุ่ม (role="radiogroup") */
  id?: string;
  className?: string;
};

/**
 * กลุ่มปุ่มเลือก 1 ค่า ใช้คีย์บอร์ดแบบ native (ลูกศรเปลี่ยนตัวเลือก)
 * ref ชี้ไปที่ตัวเลือกแรก (react-hook-form ใช้ focus ช่องที่ error ได้)
 */
export const RadioGroup = forwardRef<HTMLInputElement, RadioGroupProps>(function RadioGroup(
  {
    options,
    layout = "inline",
    variant = "plain",
    name,
    value,
    defaultValue,
    onChange,
    onBlur,
    error,
    disabled,
    id,
    className,
    "aria-describedby": describedBy,
    "aria-invalid": ariaInvalid,
    ...aria
  },
  ref,
) {
  const autoId = useId();
  const groupId = id ?? autoId;
  const groupName = name ?? groupId;
  const errorId = typeof error === "string" && error ? `${groupId}-error` : undefined;
  const invalid = Boolean(error) || ariaInvalid === true || ariaInvalid === "true";

  return (
    <div className={className}>
      <div
        {...aria}
        id={groupId}
        role="radiogroup"
        aria-invalid={invalid || undefined}
        aria-describedby={cx(describedBy, errorId) || undefined}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) onBlur?.();
        }}
        className={cx(
          "flex flex-col",
          variant === "boxed" && "gap-2",
          layout === "inline" && "md:flex-row md:flex-wrap",
          layout === "inline" && (variant === "boxed" ? "md:gap-3" : "md:gap-x-6"),
        )}
      >
        {options.map((option, i) => (
          <Radio
            key={option.value}
            ref={i === 0 ? ref : undefined}
            name={groupName}
            value={option.value}
            label={option.label}
            variant={variant}
            disabled={disabled || option.disabled}
            aria-invalid={invalid || undefined}
            {...(value !== undefined
              ? { checked: value === option.value }
              : { defaultChecked: defaultValue === option.value })}
            onChange={(e) => {
              if (e.target.checked) onChange?.(option.value);
            }}
          />
        ))}
      </div>
      {errorId && (
        <ErrorText id={errorId} className="mt-1">
          {error}
        </ErrorText>
      )}
    </div>
  );
});
