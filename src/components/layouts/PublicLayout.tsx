import type { ReactNode } from "react";

export type PublicLayoutProps = {
  /** ส่วนหัว (มักเป็น <PageHeader>) */
  header?: ReactNode;
  /** ส่วนท้าย (มักเป็น <SiteFooter>) */
  footer?: ReactNode;
  children: ReactNode;
};

/**
 * โครงหน้าฝั่งผู้ปกครอง: ส่วนหัว · เนื้อหา · ส่วนท้าย (ติดล่างจอเสมอ)
 * เนื้อหากว้างเต็มจอ แต่ละหน้าจำกัดความกว้างเองด้วย <PageContainer> (เช่น HeroBanner ต้องเต็มจอ)
 */
export function PublicLayout({ header, footer, children }: PublicLayoutProps) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-bg">
      {header}
      <main id="main" className="flex w-full flex-1 flex-col">
        {children}
      </main>
      {footer}
    </div>
  );
}
