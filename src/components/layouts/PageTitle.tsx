import type { ReactNode } from "react";
import { KeepWords } from "@/components/ui";

export type PageTitleProps = {
  /** หัวเรื่องของหน้า (h1) · ถ้าเป็นข้อความ ตัดบรรทัดเฉพาะตรงช่องว่าง (ไม่ตัดกลางคำภาษาไทย) */
  title: ReactNode;
  /** บรรทัดใต้หัวเรื่อง เช่น "โรงเรียนเจี้ยนหัว · ระบบออนไลน์" */
  subtitle?: ReactNode;
};

/**
 * หัวเรื่องของหน้า (Figma "PageHeader" › Title): หัวเรื่อง · บรรทัดรอง · เส้นสั้นสี primary
 * มือถือชิดซ้าย · desktop จัดกึ่งกลาง
 * breadcrumb อยู่ที่ <PageHeader>
 */
export function PageTitle({ title, subtitle }: PageTitleProps) {
  return (
    <div className="flex flex-col items-start gap-1.5 px-page-mobile pt-5 pb-3 text-start md:items-center md:px-6 md:pt-10 md:pb-6 md:text-center">
      <h1 className="text-h2 text-text">{typeof title === "string" ? <KeepWords>{title}</KeepWords> : title}</h1>
      {subtitle && <p className="text-secondary text-text-muted">{subtitle}</p>}
      <span aria-hidden="true" className="h-0.75 w-16 bg-primary" />
    </div>
  );
}
