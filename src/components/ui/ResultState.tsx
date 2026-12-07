import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Icon, type IconName } from "./Icon";

export type ResultStateProps = {
  /** ไอคอนในวงกลม (ตั้งต้น "check-circle") */
  icon?: IconName;
  /** สีของไอคอน (ตั้งต้น "success") */
  tone?: "success" | "danger";
  /** หัวเรื่อง เช่น "เสร็จเรียบร้อย" */
  title: ReactNode;
  /** คำอธิบายใต้หัวเรื่อง */
  description?: ReactNode;
  /** เนื้อหาต่อจากหัวเรื่อง เช่น เลขที่ใบสมัคร ปุ่ม */
  children?: ReactNode;
  className?: string;
};

const TONE_CLASS = { success: "text-success", danger: "text-danger" } as const;

/** การ์ดผลลัพธ์ของการทำรายการ (Figma S13): กว้างสุด 720px · ไอคอนใหญ่ · หัวเรื่อง · เนื้อหา จัดกึ่งกลาง */
export function ResultState({
  icon = "check-circle",
  tone = "success",
  title,
  description,
  children,
  className,
}: ResultStateProps) {
  return (
    <div
      className={cx(
        "mx-auto flex w-full max-w-180 flex-col items-center gap-4 border border-border bg-surface px-module-mobile py-10 text-center rounded-card md:px-module md:py-12",
        className,
      )}
    >
      <Icon name={icon} size={52} strokeWidth={1.5} className={TONE_CLASS[tone]} />
      <div className="flex flex-col gap-1">
        <h2 className="text-h2 text-text">{title}</h2>
        {description && <p className="text-secondary text-text-muted">{description}</p>}
      </div>
      {children}
    </div>
  );
}
