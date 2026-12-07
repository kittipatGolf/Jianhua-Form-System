import type { ReactNode } from "react";

export type CmsLayoutProps = {
  /** แถบเมนูซ้าย (<CmsSidebar>) */
  sidebar: ReactNode;
  /** แถบบน (<CmsTopBar>) */
  topBar: ReactNode;
  children: ReactNode;
};

/**
 * โครงหน้า CMS ที่เข้าสู่ระบบแล้ว (desktop): Sidebar ซ้าย (ติดจอ) · TopBar + เนื้อหาขวา
 * เนื้อหาเว้นขอบ 32 · ระยะระหว่างส่วน 24 (Figma A02 "Content")
 */
export function CmsLayout({ sidebar, topBar, children }: CmsLayoutProps) {
  return (
    <div className="flex min-h-full flex-1 bg-bg">
      {sidebar}
      <div className="flex min-w-0 flex-1 flex-col">
        {topBar}
        <main id="main" className="flex flex-1 flex-col gap-6 px-module pt-8 pb-12 print:p-0">
          {children}
        </main>
      </div>
    </div>
  );
}
