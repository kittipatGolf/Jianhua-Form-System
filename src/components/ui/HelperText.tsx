import type { HTMLAttributes } from "react";
import { cx } from "@/lib/cx";
import { Icon } from "./Icon";

export type HelperTextProps = HTMLAttributes<HTMLParagraphElement>;

/** คำอธิบายใต้ช่องกรอก (12px สี text-muted) ผูกกับช่องด้วย id + aria-describedby */
export function HelperText({ className, ...rest }: HelperTextProps) {
  return <p {...rest} className={cx("text-caption text-text-muted", className)} />;
}

export type ErrorTextProps = HTMLAttributes<HTMLParagraphElement>;

/**
 * ข้อความ error ใต้ช่องกรอก (12px สี danger + ไอคอน alert-circle)
 * role="alert" ให้ screen reader อ่านทันทีเมื่อ error ปรากฏ
 */
export function ErrorText({ className, children, ...rest }: ErrorTextProps) {
  return (
    <p
      role="alert"
      {...rest}
      className={cx("flex items-start gap-1 text-caption text-danger", className)}
    >
      <Icon name="alert-circle" size="sm" className="mt-px" />
      <span>{children}</span>
    </p>
  );
}
