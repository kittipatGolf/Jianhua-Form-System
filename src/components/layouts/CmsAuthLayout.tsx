import type { ReactNode } from "react";
import { CmsBrand, type CmsBrandProps } from "./CmsBrand";

export type CmsAuthLayoutProps = {
  brand: CmsBrandProps;
  /** หัวเรื่องการ์ด (h1) เช่น "เข้าสู่ระบบหลังบ้าน" */
  title: ReactNode;
  description?: ReactNode;
  /** เนื้อหาการ์ด (ฟอร์ม) */
  children: ReactNode;
};

/** หน้าเข้าสู่ระบบของ CMS (Figma A01): ตรากลางจอ + การ์ดกว้าง 440 */
export function CmsAuthLayout({ brand, title, description, children }: CmsAuthLayoutProps) {
  return (
    <main id="main" className="flex min-h-full flex-1 flex-col items-center justify-center gap-6 bg-bg px-page-mobile py-12">
      <CmsBrand {...brand} className="px-5 py-3 rounded-button" />
      <div className="flex w-full max-w-cms-login-card flex-col gap-5 border border-border bg-surface p-module rounded-card">
        <h1 className="text-h2 text-text">{title}</h1>
        {description && <p className="text-secondary text-text-muted">{description}</p>}
        {children}
      </div>
    </main>
  );
}
