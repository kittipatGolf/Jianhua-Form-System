"use client";

import { Button, type ButtonSize, type ButtonVariant } from "./Button";
import { useToast } from "./Toast";

export type CopyButtonProps = {
  /** ข้อความที่คัดลอก */
  text: string;
  /** ข้อความบนปุ่ม (ตั้งต้น "คัดลอก") */
  label?: string;
  /** แจ้งเมื่อคัดลอกสำเร็จ (ตั้งต้น "คัดลอกแล้ว") */
  successMessage?: string;
  /** แจ้งเมื่อคัดลอกไม่ได้ เช่น เบราว์เซอร์ไม่อนุญาต */
  errorMessage?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  "aria-label"?: string;
  className?: string;
};

/** ปุ่มคัดลอกข้อความลงคลิปบอร์ด แล้วแจ้งผลด้วย Toast */
export function CopyButton({
  text,
  label = "คัดลอก",
  successMessage = "คัดลอกแล้ว",
  errorMessage = "คัดลอกไม่สำเร็จ กรุณาจดไว้เอง",
  variant = "secondary",
  size,
  className,
  "aria-label": ariaLabel,
}: CopyButtonProps) {
  const toast = useToast();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast.show({ type: "success", message: successMessage });
    } catch {
      toast.show({ type: "error", message: errorMessage });
    }
  };

  return (
    <Button variant={variant} size={size} iconLeft="copy" onClick={copy} aria-label={ariaLabel} className={className}>
      {label}
    </Button>
  );
}
