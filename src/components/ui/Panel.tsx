import type { HTMLAttributes } from "react";
import { cx } from "@/lib/cx";

export type PanelProps = HTMLAttributes<HTMLDivElement>;

/** กล่องพื้นหลังเทาอ่อน สำหรับข้อความที่ต้องอ่าน เช่น ข้อความรับรองในแบบฟอร์มมอบตัว (S12) */
export function Panel({ className, ...rest }: PanelProps) {
  return (
    <div {...rest} className={cx("bg-surface-muted px-4 py-3 text-body text-text rounded-card md:px-5 md:py-4", className)} />
  );
}
