"use client";

import {
  useEffect,
  useId,
  useRef,
  type DialogHTMLAttributes,
  type ReactNode,
} from "react";
import { cx } from "@/lib/cx";
import { Icon } from "./Icon";
import { KeepWords } from "./KeepWords";

export type ModalProps = Omit<
  DialogHTMLAttributes<HTMLDialogElement>,
  "open" | "title" | "onClose" | "onCancel"
> & {
  /** เปิด/ปิดโมดัล (controlled) */
  open: boolean;
  /** เรียกเมื่อผู้ใช้ขอปิด: กด Esc, กดปุ่ม X หรือคลิกพื้นหลัง */
  onClose: () => void;
  /** หัวข้อ (ผูกเป็นชื่อของ dialog ให้ screen reader) */
  title: ReactNode;
  /** เนื้อหาเหนือหัวข้อ เช่น Badge */
  eyebrow?: ReactNode;
  /** เนื้อหา */
  children?: ReactNode;
  /** ส่วนท้าย มักเป็นปุ่ม (เรียงแนวนอนชิดขวา · ไม่พอที่ขึ้นบรรทัดใหม่ · ปุ่ม fullWidth เต็มแถว) */
  footer?: ReactNode;
  /** ความกว้างสูงสุด (ตั้งต้น "md") */
  size?: "sm" | "md" | "lg";
  /** แบ่งหัวและท้ายด้วยเส้นคั่น เช่น โมดัลตรวจรายการ */
  layout?: "stacked" | "divided";
  /** ซ่อนปุ่ม X มุมขวาบน */
  hideCloseButton?: boolean;
  /** ไม่ปิดเมื่อคลิกพื้นหลัง (เช่น ระหว่างบันทึก) */
  disableBackdropClose?: boolean;
};

const SIZE_CLASS = { sm: "max-w-md", md: "max-w-lg", lg: "max-w-2xl" } as const;

/**
 * โมดัลบน native <dialog> (showModal)
 * เบราว์เซอร์จัดการ focus trap, Esc และคืนโฟกัสเมื่อปิดให้ · ล็อกการเลื่อนหน้าระหว่างเปิด
 */
export function Modal({
  open,
  onClose,
  title,
  eyebrow,
  children,
  footer,
  size = "md",
  layout = "stacked",
  hideCloseButton = false,
  disableBackdropClose = false,
  className,
  ...rest
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const divided = layout === "divided";

  // ปิด dialog ตอน cleanup ด้วย: Next (cacheComponents) ซ่อนหน้าเก่าด้วย <Activity> แทนการ unmount
  // ถ้า dialog ยังเปิดแบบ modal ค้างอยู่ หน้าใหม่ทั้งหน้าจะถูกทำให้ inert (กดอะไรไม่ได้)
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!open) {
      if (dialog.open) dialog.close();
      return;
    }
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [open]);

  return (
    <dialog
      {...rest}
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        // Esc: ให้ parent เป็นคนปิดผ่าน open=false
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (!disableBackdropClose && e.target === e.currentTarget) onClose();
      }}
      className={cx(
        // มือถือเว้นขอบซ้ายขวาเท่าขอบหน้า (Figma S01b / S10b)
        "m-auto w-[calc(100%-2*var(--size-page-margin-mobile))] bg-surface p-0 text-text shadow-overlay rounded-card md:w-full",
        "backdrop:bg-inverse/50",
        SIZE_CLASS[size],
        className,
      )}
    >
      <div className={cx("flex flex-col", !divided && "gap-4 p-module-mobile md:p-module")}>
        <div className={cx(
          "flex justify-between gap-4",
          divided ? "min-h-17 items-center border-b border-border px-page-mobile py-4 md:px-6" : "items-start",
        )}>
          <div className="flex min-w-0 flex-col items-start gap-4">
            {eyebrow}
            <h2 id={titleId} className="text-h3">
              {typeof title === "string" ? <KeepWords>{title}</KeepWords> : title}
            </h2>
          </div>
          {!hideCloseButton && (
            <button
              type="button"
              onClick={onClose}
              aria-label="ปิด"
              className={cx(
                "focus-ring inline-flex shrink-0 items-center justify-center rounded-button text-text-muted hover:bg-surface-muted hover:text-text",
                divided ? "-me-2 size-page-button" : "-me-3 -mt-2 size-touch",
              )}
            >
              <Icon name="x" />
            </button>
          )}
        </div>
        {children && <div className={cx("text-body", divided && "p-module-mobile md:p-6")}>{children}</div>}
        {footer && (
          <div className={cx(
            "flex flex-wrap justify-end gap-3",
            divided ? "border-t border-border px-page-mobile py-4 md:px-6" : "pt-2",
          )}>
            {footer}
          </div>
        )}
      </div>
    </dialog>
  );
}
