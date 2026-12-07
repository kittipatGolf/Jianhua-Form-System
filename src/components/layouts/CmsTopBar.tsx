import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import type { BreadcrumbItem } from "./PageHeader";

export type CmsTopBarProps = {
  /** เส้นทาง (ตัวสุดท้ายคือหน้าปัจจุบัน) */
  breadcrumb: readonly BreadcrumbItem[];
  /** ด้านขวา เช่น ตัวเลือกปีการศึกษา + ป้ายสถานะรอบ */
  actions?: ReactNode;
};

/** แถบบนของ CMS (Figma "CMS/TopBar"): breadcrumb ซ้าย · ปีการศึกษาและสถานะรอบขวา */
export function CmsTopBar({ breadcrumb, actions }: CmsTopBarProps) {
  return (
    <header className="flex h-cms-topbar shrink-0 print:hidden items-center justify-between gap-4 border-b border-border bg-surface px-module">
      <nav aria-label="เส้นทาง" className="min-w-0">
        <ol className="flex flex-wrap items-center gap-x-2 text-secondary text-text-muted">
          {breadcrumb.map((item, i) => {
            const last = i === breadcrumb.length - 1;
            return (
              <Fragment key={i}>
                {i > 0 && (
                  <li aria-hidden="true" className="text-border-field">
                    /
                  </li>
                )}
                <li>
                  {item.href && !last ? (
                    <Link href={item.href} className="focus-ring rounded-button hover:text-text hover:underline">
                      {item.label}
                    </Link>
                  ) : (
                    <span aria-current={last ? "page" : undefined}>{item.label}</span>
                  )}
                </li>
              </Fragment>
            );
          })}
        </ol>
      </nav>
      {actions && <div className="flex shrink-0 items-center gap-3">{actions}</div>}
    </header>
  );
}
