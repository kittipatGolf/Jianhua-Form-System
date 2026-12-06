"use client";

import type { HTMLAttributes } from "react";
import { Button, Icon, useToast } from "@/components/ui";
import { content, formatAccountNo } from "@/lib/content";
import { cx } from "@/lib/cx";

export type BankAccountCardProps = HTMLAttributes<HTMLDivElement> & {
  /** "stacked" = เรียงแนวตั้ง (ตั้งต้น) · "row" = เลขบัญชีกับปุ่มคัดลอกอยู่แถวเดียวกันบน desktop */
  layout?: "stacked" | "row";
};

/**
 * ข้อมูลชำระค่าสมัคร: ค่าสมัคร ธนาคาร เลขบัญชี ชื่อบัญชี (อ่านจาก src/lib/content.ts)
 * ปุ่ม "คัดลอก" คัดลอกเฉพาะตัวเลขของเลขบัญชี
 */
export function BankAccountCard({ layout = "stacked", className, ...rest }: BankAccountCardProps) {
  const toast = useToast();
  const { payment, admission } = content;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(payment.accountNo);
      toast.show({ type: "success", message: "คัดลอกเลขบัญชีแล้ว" });
    } catch {
      toast.show({ type: "error", message: "คัดลอกไม่สำเร็จ กรุณาจดเลขบัญชีเอง" });
    }
  };

  return (
    <div
      {...rest}
      className={cx("flex flex-col gap-4 border border-border bg-surface p-5 rounded-card", className)}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-body-medium text-text">
          <Icon name="receipt" className="text-primary-text" />
          ค่าสมัคร
        </span>
        <span className="text-h3 text-primary-text">{admission.fee}</span>
      </div>

      <div
        className={cx(
          "flex flex-col gap-3 border-t border-border pt-4",
          layout === "row" && "md:flex-row md:items-end md:justify-between",
        )}
      >
        <dl className="flex flex-col gap-1">
          <dt className="sr-only">ธนาคาร</dt>
          <dd className="text-secondary text-text-muted">{payment.bankName}</dd>
          <dt className="sr-only">เลขบัญชี</dt>
          <dd className="text-h2 tabular-nums text-text">{formatAccountNo(payment.accountNo)}</dd>
          <dt className="sr-only">ชื่อบัญชี</dt>
          <dd className="text-body text-text">ชื่อบัญชี {payment.accountName}</dd>
        </dl>
        <Button
          variant="secondary"
          iconLeft="copy"
          onClick={copy}
          aria-label={`คัดลอกเลขบัญชี ${formatAccountNo(payment.accountNo)}`}
          className={layout === "row" ? "self-start md:self-auto" : "self-start"}
        >
          คัดลอก
        </Button>
      </div>
    </div>
  );
}
