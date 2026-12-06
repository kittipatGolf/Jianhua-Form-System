import type { LabelHTMLAttributes } from "react";
import { cx } from "@/lib/cx";

export type LabelProps = LabelHTMLAttributes<HTMLLabelElement> & {
  /**
   * true → แสดง * สี danger (ช่องบังคับ)
   * "optional" → แสดง "(ถ้ามี)"
   * ไม่ส่ง → ไม่แสดงอะไรเพิ่ม
   */
  required?: boolean | "optional";
};

/** ป้ายชื่อช่องกรอก ใช้คู่กับ htmlFor ของช่อง (Field / FormRow ผูกให้อัตโนมัติ) */
export function Label({ required, className, children, ...rest }: LabelProps) {
  return (
    <label {...rest} className={cx("text-label text-text", className)}>
      {children}
      {required === true && (
        // ดอกจันเป็นสัญลักษณ์ภาพ ช่องกรอกบอก screen reader ด้วย aria-required อยู่แล้ว
        <span aria-hidden="true" className="ms-0.5 text-danger">
          *
        </span>
      )}
      {required === "optional" && (
        <span className="ms-1 text-secondary text-text-muted">(ถ้ามี)</span>
      )}
    </label>
  );
}
