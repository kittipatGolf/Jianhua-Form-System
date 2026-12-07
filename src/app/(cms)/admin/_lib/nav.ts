/** เมนู Sidebar ของ CMS (ตอนนี้มีแค่ role admin: เห็นทุกเมนู) · เมนู active จาก pathname */
import type { AdminCounts } from "@/types/admin";
import { ADMIN_ROUTES, adminRoundFormHref, getAdminRoundYear, isUnder } from "@/lib/admin/routes";
import { content } from "@/lib/content";
import type { IconName } from "@/components/ui";
import type { BreadcrumbItem, CmsNavGroup } from "@/components/layouts";

const { pages, navGroups } = content.cms;

type PageKey = keyof typeof pages;
type NavDef = { key: PageKey; icon: IconName; count?: keyof AdminCounts };

const GROUPS: { label: string; items: NavDef[] }[] = [
  {
    label: navGroups.routine,
    items: [
      { key: "home", icon: "dashboard" },
      { key: "applications", icon: "inbox" },
      { key: "slips", icon: "receipt", count: "slipPending" },
      { key: "handover", icon: "clipboard-check", count: "handoverPending" },
    ],
  },
  {
    label: navGroups.settings,
    items: [
      { key: "rounds", icon: "layers" },
      { key: "form", icon: "list-checks" },
      { key: "content", icon: "image" },
      { key: "users", icon: "users" },
    ],
  },
];

const ALL_ITEMS = GROUPS.flatMap((g) => g.items);

/** หน้า "ภาพรวม" active เฉพาะ /admin · หน้าอื่น active รวมหน้าย่อย */
function isActive(key: PageKey, pathname: string) {
  const year = getAdminRoundYear(pathname);
  if (year && pathname === adminRoundFormHref(year)) return key === "form";
  return key === "home" ? pathname === ADMIN_ROUTES.home : isUnder(pathname, ADMIN_ROUTES[key]);
}

export function buildNav(pathname: string, counts?: AdminCounts): CmsNavGroup[] {
  return GROUPS.map((group) => ({
    label: group.label,
    items: group.items.map((item) => {
      const page = pages[item.key];
      return {
        href: ADMIN_ROUTES[item.key],
        label: page.title,
        icon: item.icon,
        count: item.count ? counts?.[item.count] : undefined,
        countLabel: "countLabel" in page ? page.countLabel : undefined,
        active: isActive(item.key, pathname),
      };
    }),
  }));
}

/** breadcrumb ของ TopBar: ชื่อเมนูของหน้าปัจจุบัน · หน้าย่อยต่อท้ายด้วย crumb (เช่น "ใบสมัคร / JH2570-000123") */
export function buildBreadcrumb(pathname: string, crumb?: string | null): BreadcrumbItem[] {
  const item = ALL_ITEMS.find((i) => isActive(i.key, pathname));
  if (!item) return [{ label: pages.home.title, href: ADMIN_ROUTES.home }];
  const href = ADMIN_ROUTES[item.key];
  return pathname === href
    ? [{ label: pages[item.key].title }]
    : [{ label: pages[item.key].title, href }, { label: crumb ?? "…" }];
}
