"use client";

import type { ReactNode } from "react";
import { Button } from "./Button";
import { Modal } from "./Modal";

export type ConfirmModalProps = {
  open: boolean;
  /** "danger" = ปุ่มยืนยันสีแดง ใช้กับการกระทำที่ย้อนกลับยาก (ตั้งต้น "default") */
  variant?: "default" | "danger";
  title: ReactNode;
  /** คำอธิบายผลของการยืนยัน */
  description?: ReactNode;
  /** ข้อความปุ่มยืนยัน (ตั้งต้น "ยืนยัน") */
  confirmLabel?: string;
  /** ข้อความปุ่มยกเลิก (ตั้งต้น "ยกเลิก") */
  cancelLabel?: string;
  /** กำลังดำเนินการ: ปุ่มยืนยันแสดง loading และปิดโมดัลไม่ได้ */
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/**
 * โมดัลยืนยันการกระทำ ใช้ทั้ง "ยืนยันบันทึก" (ฟอร์ม) และ "ปิดการใช้งานผู้ใช้" (CMS)
 * ปุ่มยกเลิกได้โฟกัสก่อน เพื่อกัน Enter โดยไม่ตั้งใจ
 */
export function ConfirmModal({
  open,
  variant = "default",
  title,
  description,
  confirmLabel = "ยืนยัน",
  cancelLabel = "ยกเลิก",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const close = () => {
    if (!loading) onCancel();
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title={title}
      size="sm"
      role="alertdialog"
      hideCloseButton
      disableBackdropClose={loading}
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={loading} autoFocus>
            {cancelLabel}
          </Button>
          <Button
            variant={variant === "danger" ? "danger" : "primary"}
            onClick={onConfirm}
            loading={loading}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      {description && <p className="text-text-muted">{description}</p>}
    </Modal>
  );
}
