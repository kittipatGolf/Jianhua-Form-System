import type { ReactNode } from "react";
import { ErrorText, HelperText, Label } from "@/components/ui";
import { cx } from "@/lib/cx";
import { useFieldA11y, type FieldControlProps } from "./field-a11y";

export type FieldWidth = "full" | "1-2" | "1-3";

const WIDTH_CLASS: Record<FieldWidth, string> = {
  full: "md:max-w-field-full",
  "1-2": "md:max-w-field-1-2",
  "1-3": "md:max-w-field-1-3",
};

export type FieldProps = {
  /** ป้ายชื่อช่อง */
  label: ReactNode;
  /** true = แสดง * · "optional" = แสดง "(ถ้ามี)" */
  required?: boolean | "optional";
  /** คำอธิบายใต้ช่อง */
  helper?: ReactNode;
  /** ข้อความ error (เช่น fieldState.error?.message) */
  error?: string;
  /**
   * ความกว้างสูงสุดบน desktop: "full" 720px (ตั้งต้น) · "1-2" 348px · "1-3" 224px
   * บนมือถือกว้างเต็มเสมอ และไม่เกินช่อง grid ที่วางอยู่
   */
  width?: FieldWidth;
  /** id ของช่องกรอก (ไม่ส่งจะสร้างให้) */
  id?: string;
  className?: string;
  /**
   * ช่องกรอก: ส่งเป็นฟังก์ชันเพื่อรับ props a11y (id, aria-describedby, aria-invalid ฯลฯ)
   * เช่น `{(p) => <Input {...p} {...register("phone")} mask="phone" />}`
   */
  children: ReactNode | ((controlProps: FieldControlProps) => ReactNode);
};

/**
 * ป้าย + ช่องกรอก + helper/error แนวตั้ง ผูก id และ aria-describedby ให้ช่องอัตโนมัติ
 * ใช้ใน grid ฟอร์ม 3 คอลัมน์ (gap-gutter)
 */
export function Field({
  label,
  required,
  helper,
  error,
  width = "full",
  id,
  className,
  children,
}: FieldProps) {
  const { controlId, labelId, helperId, errorId, controlProps } = useFieldA11y({
    id,
    helper,
    error,
    required,
  });

  return (
    <div className={cx("flex w-full min-w-0 flex-col gap-1", WIDTH_CLASS[width], className)}>
      <Label id={labelId} htmlFor={controlId} required={required}>
        {label}
      </Label>
      {typeof children === "function" ? children(controlProps) : children}
      {helper && <HelperText id={helperId}>{helper}</HelperText>}
      {error && <ErrorText id={errorId}>{error}</ErrorText>}
    </div>
  );
}
