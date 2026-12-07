import type { ReactNode } from "react";

export type CmsPageHeadingProps = {
  /** หัวเรื่องของหน้า (h1) */
  title: ReactNode;
  description?: ReactNode;
  /** ปุ่มด้านขวา เช่น Export Excel · บันทึก */
  actions?: ReactNode;
};

/** หัวเรื่องของหน้าใน CMS (Figma "CMS/PageHeading"): หัวเรื่อง + คำอธิบายซ้าย · ปุ่มขวา */
export function CmsPageHeading({ title, description, actions }: CmsPageHeadingProps) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h1 className="text-h2 text-text">{title}</h1>
        {description && <p className="text-secondary text-text-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-3">{actions}</div>}
    </div>
  );
}
