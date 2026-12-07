import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, Skeleton, type IconName } from "@/components/ui";
import { cx } from "@/lib/cx";
import { CmsBrand, type CmsBrandProps } from "./CmsBrand";

export type CmsNavItem = {
  href: string;
  label: ReactNode;
  icon: IconName;
  /** ตัวเลขท้ายเมนู เช่น สลิปรอตรวจ (0 หรือไม่ส่ง = ไม่แสดง) */
  count?: number;
  /** คำอธิบายตัวเลขสำหรับ screen reader เช่น "รอตรวจ" */
  countLabel?: string;
  /** หน้าปัจจุบัน */
  active?: boolean;
};

export type CmsNavGroup = {
  label: ReactNode;
  items: readonly CmsNavItem[];
};

export type CmsSidebarProps = {
  brand: CmsBrandProps;
  /** บรรทัดใต้ตรา เช่น "ระบบรับสมัคร · หลังบ้าน" */
  caption?: ReactNode;
  /** กลุ่มเมนู (กลุ่มที่ไม่มีเมนูไม่แสดง) */
  groups: readonly CmsNavGroup[];
  /** ผู้ใช้ที่เข้าสู่ระบบ (ไม่ส่ง = กำลังโหลด) */
  user?: { name: string; roleLabel: ReactNode };
  onLogout?: () => void;
  /** ข้อความปุ่มออกจากระบบ (ใช้เป็นชื่อของปุ่มไอคอน) */
  logoutLabel?: string;
  logoutLoading?: boolean;
  /** aria-label ของ nav (ตั้งต้น "เมนูหลัก") */
  navLabel?: string;
};

/** ตัวอักษรย่อจากชื่อ-นามสกุล เช่น "สมใจ ใจดี" → "สใ" */
function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => Array.from(part)[0] ?? "")
    .join("");
}

function NavLink({ item }: { item: CmsNavItem }) {
  const showCount = item.count !== undefined && item.count > 0;
  return (
    <Link
      href={item.href}
      aria-current={item.active ? "page" : undefined}
      className={cx(
        "focus-ring flex min-h-touch w-full items-center gap-3 px-3 py-2.5 text-label rounded-button",
        item.active ? "bg-primary-subtle text-primary-text" : "text-text hover:bg-surface-muted",
      )}
    >
      <Icon name={item.icon} className="shrink-0" />
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      {showCount && (
        <span className={cx(
          "shrink-0 px-2 py-px text-caption rounded-pill",
          item.active ? "bg-primary text-text-on-primary" : "bg-surface-muted text-text",
        )}>
          {item.count}
          {item.countLabel && <span className="sr-only"> {item.countLabel}</span>}
        </span>
      )}
    </Link>
  );
}

/**
 * แถบเมนูซ้ายของ CMS (Figma "CMS/Sidebar" · desktop)
 * ตรา · คำอธิบาย · กลุ่มเมนู (เมนูปัจจุบันพื้น primary-subtle) · ผู้ใช้ + ปุ่มออกจากระบบ
 */
export function CmsSidebar({
  brand,
  caption,
  groups,
  user,
  onLogout,
  logoutLabel = "ออกจากระบบ",
  logoutLoading,
  navLabel = "เมนูหลัก",
}: CmsSidebarProps) {
  return (
    <aside className="sticky top-0 flex h-screen print:hidden w-cms-sidebar shrink-0 flex-col border-r border-border bg-surface">
      <CmsBrand {...brand} className={cx("h-cms-brand shrink-0 px-4 py-3", brand.className)} />
      {caption && <p className="px-4 pt-3 pb-1 text-caption text-text-muted">{caption}</p>}

      <nav aria-label={navLabel} className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-4 pt-2 pb-4">
        {groups
          .filter((group) => group.items.length > 0)
          .map((group, i) => (
            <div key={i} className="flex flex-col gap-1">
              <p className="px-3 pt-4 pb-1.5 text-caption text-text-muted">{group.label}</p>
              <ul className="flex flex-col gap-1">
                {group.items.map((item) => (
                  <li key={item.href}>
                    <NavLink item={item} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
      </nav>

      <div className="flex shrink-0 items-center gap-3 border-t border-border p-4">
        {user ? (
          <>
            <span
              aria-hidden="true"
              className="grid size-avatar shrink-0 place-items-center bg-primary-subtle text-label text-primary-text rounded-pill"
            >
              {initials(user.name)}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-label text-text">{user.name}</span>
              <span className="truncate text-caption text-text-muted">{user.roleLabel}</span>
            </span>
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                disabled={logoutLoading}
                aria-label={logoutLabel}
                title={logoutLabel}
                className="focus-ring grid size-touch shrink-0 place-items-center text-text-muted rounded-button hover:bg-surface-muted hover:text-text disabled:cursor-wait"
              >
                <Icon name={logoutLoading ? "loader" : "log-out"} className={cx(logoutLoading && "animate-spin")} />
              </button>
            )}
          </>
        ) : (
          <>
            <Skeleton className="size-avatar shrink-0 rounded-pill" />
            <span className="flex flex-1 flex-col gap-1">
              <Skeleton className="w-3/4" />
              <Skeleton className="w-1/2" />
            </span>
          </>
        )}
      </div>
    </aside>
  );
}
