"use client";

import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from "react";
import { cx } from "@/lib/cx";
import { ErrorText } from "./HelperText";
import { Icon } from "./Icon";

export type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  /** ข้อความข้างช่อง */
  label: ReactNode;
  /** true = สถานะ error · string = แสดงข้อความ error ใต้ช่อง */
  error?: boolean | string;
};

/**
 * ช่องติ๊ก (input type="checkbox") พื้นที่กดสูงอย่างน้อย 44px
 * checked / onChange เป็นแบบ native จึงใช้กับ register() ของ react-hook-form ได้ตรง ๆ
 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, error, id, className, "aria-describedby": describedBy, "aria-invalid": ariaInvalid, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const errorId = typeof error === "string" && error ? `${inputId}-error` : undefined;
  const invalid = Boolean(error) || ariaInvalid === true || ariaInvalid === "true";

  return (
    <div className={className}>
      <label
        htmlFor={inputId}
        className={cx(
          "inline-flex min-h-touch cursor-pointer items-center gap-2 text-body text-text",
          "has-disabled:cursor-not-allowed has-disabled:text-text-muted",
        )}
      >
        <span className="relative grid shrink-0 place-items-center">
          <input
            {...rest}
            ref={ref}
            id={inputId}
            type="checkbox"
            aria-invalid={invalid || undefined}
            aria-describedby={cx(describedBy, errorId) || undefined}
            className={cx(
              "peer focus-ring size-5 cursor-[inherit] appearance-none rounded-button border-2 border-border-field bg-surface",
              "checked:border-primary checked:bg-primary aria-invalid:border-danger",
              "disabled:border-border disabled:bg-surface-muted disabled:checked:bg-border",
            )}
          />
          <Icon
            name="check"
            size="sm"
            strokeWidth={3}
            className="pointer-events-none absolute text-text-on-primary opacity-0 peer-checked:opacity-100 peer-disabled:text-text-muted"
          />
        </span>
        <span>{label}</span>
      </label>
      {errorId && <ErrorText id={errorId}>{error}</ErrorText>}
    </div>
  );
});
