"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cx } from "@/lib/cx";

export type SwitchProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "onChange" | "role" | "type" | "children"
> & {
  /** สถานะเปิด/ปิด (controlled) */
  checked: boolean;
  /** ส่งสถานะใหม่เมื่อกด */
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  /** ข้อความข้างสวิตช์ ถ้าไม่ส่งต้องใส่ aria-label หรือ aria-labelledby แทน */
  label?: ReactNode;
};

/** สวิตช์เปิด/ปิด ขนาด 44×24 (role="switch") พื้นที่กดสูง 44px */
export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(function Switch(
  { checked, onChange, disabled, label, className, onClick, ...rest },
  ref,
) {
  return (
    <button
      {...rest}
      ref={ref}
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) onChange?.(!checked);
      }}
      className={cx(
        "group inline-flex min-h-touch items-center gap-3 text-body text-text outline-none",
        "disabled:cursor-not-allowed disabled:text-text-muted",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cx(
          "relative inline-flex h-switch-h w-switch-w shrink-0 rounded-pill bg-border-field transition-colors",
          "group-aria-checked:bg-primary group-focus-visible:shadow-focus",
          "group-disabled:bg-border group-disabled:group-aria-checked:bg-primary-subtle",
        )}
      >
        <span className="absolute start-0.5 top-0.5 size-5 rounded-pill bg-surface transition-transform group-aria-checked:translate-x-5 rtl:group-aria-checked:-translate-x-5" />
      </span>
      {label && <span>{label}</span>}
    </button>
  );
});
