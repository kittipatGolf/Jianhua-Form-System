/** หน้าข้อความของ CMS: เมนูที่ยังไม่มีแบบหน้าจอ (coming-soon) และไม่พบหน้า (404) */
import { adminContent } from "./content.js";
import { mountProtectedAdminLayout } from "./guard.js";
import { messageState } from "./page-states.js";
import { ADMIN_ROUTES } from "./routes.js";
import { button } from "../../components/ui/button/button.js";

const MENU_LABELS = {
  dashboard: adminContent.menu.dashboard,
  "school-info": adminContent.menu.schoolInfo,
  organization: adminContent.menu.organization,
  "student-stats": adminContent.menu.studentStats,
  news: adminContent.menu.news,
  achievements: adminContent.menu.achievements,
};

export async function mountMessagePage(copy) {
  const active = new URLSearchParams(location.search).get("menu") || "";
  const title = MENU_LABELS[active] || copy.title;
  document.title = `${title} · ${adminContent.brand}`;
  const main = await mountProtectedAdminLayout({ active, title, breadcrumb: [{ label: "หน้าแรก", href: ADMIN_ROUTES.dashboard }, { label: title }] });
  main?.append(messageState({ title: copy.title, text: copy.text, action: button({ text: copy.back, variant: "light", iconLeft: "arrow-left", href: ADMIN_ROUTES.applications }) }));
}
