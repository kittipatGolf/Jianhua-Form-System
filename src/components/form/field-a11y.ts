import { useId } from "react";
import { cx } from "@/lib/cx";

/**
 * props a11y ที่ Field / FormRow ส่งให้ช่องกรอก: กระจายลงช่องได้เลย เช่น `{(p) => <Input {...p} />}`
 * - id ผูกกับ <label htmlFor>
 * - aria-labelledby ใช้กับกลุ่มที่ label ชี้ไม่ได้ (RadioGroup, DatePicker)
 * - aria-describedby ชี้ไปที่ helper และ error
 */
export type FieldControlProps = {
  id: string;
  "aria-labelledby": string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
  "aria-required"?: true;
};

/** สร้าง id ของ label / helper / error และ props a11y ของช่องกรอก */
export function useFieldA11y({
  id,
  helper,
  error,
  required,
}: {
  id?: string;
  helper?: unknown;
  error?: unknown;
  required?: boolean | "optional";
}) {
  const autoId = useId();
  const controlId = id ?? autoId;
  const labelId = `${controlId}-label`;
  const helperId = helper ? `${controlId}-helper` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;

  const controlProps: FieldControlProps = {
    id: controlId,
    "aria-labelledby": labelId,
    "aria-describedby": cx(helperId, errorId) || undefined,
    "aria-invalid": error ? true : undefined,
    "aria-required": required === true ? true : undefined,
  };

  return { controlId, labelId, helperId, errorId, controlProps };
}
