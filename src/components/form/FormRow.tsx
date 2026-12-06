import type { ReactNode } from "react";
import { ErrorText, HelperText, Label } from "@/components/ui";
import { cx } from "@/lib/cx";
import { useFieldA11y, type FieldControlProps } from "./field-a11y";

export type FormRowProps = {
  /** ป้ายชื่อด้านซ้าย */
  label: ReactNode;
  /** true = แสดง * · "optional" = แสดง "(ถ้ามี)" */
  required?: boolean | "optional";
  /** คำอธิบายใต้ช่อง */
  helper?: ReactNode;
  /** ข้อความ error */
  error?: string;
  /** เส้นคั่นใต้แถว (ตั้งต้น true) */
  divider?: boolean;
  /** id ของช่องกรอก (ไม่ส่งจะสร้างให้) */
  id?: string;
  className?: string;
  /** ช่องกรอก: ส่งเป็นฟังก์ชันเพื่อรับ props a11y เหมือน Field */
  children: ReactNode | ((controlProps: FieldControlProps) => ReactNode);
};

/**
 * แถวฟอร์มแบบป้ายซ้าย-ช่องขวา (ป้ายกว้าง 260px)
 * จอ < 768px ป้ายย้ายไปอยู่บนช่องด้วย CSS อย่างเดียว
 */
export function FormRow({
  label,
  required,
  helper,
  error,
  divider = true,
  id,
  className,
  children,
}: FormRowProps) {
  const { controlId, labelId, helperId, errorId, controlProps } = useFieldA11y({
    id,
    helper,
    error,
    required,
  });

  return (
    <div
      className={cx(
        "flex flex-col gap-1.5 py-3 md:flex-row md:gap-6 md:py-4",
        divider && "border-b border-border",
        className,
      )}
    >
      <div className="md:w-form-label md:shrink-0 md:pt-2.5">
        <Label id={labelId} htmlFor={controlId} required={required}>
          {label}
        </Label>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        {typeof children === "function" ? children(controlProps) : children}
        {helper && <HelperText id={helperId}>{helper}</HelperText>}
        {error && <ErrorText id={errorId}>{error}</ErrorText>}
      </div>
    </div>
  );
}
