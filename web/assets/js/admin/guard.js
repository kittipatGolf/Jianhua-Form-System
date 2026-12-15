import { navigate } from "../lib/dom.js";
import { adminLogout, getAdminSession } from "../api/index.js";
import { mountAdminLayout } from "../../components/layouts/admin-layout/admin-layout.js";
import { openPasswordDialog, openProfileDialog } from "./account.js";
import { adminContent } from "./content.js";
import { linesSkeleton } from "./page-states.js";
import { getAdminMenu } from "./menu.js";
import { ADMIN_ROUTES } from "./routes.js";

export function safeAdminNext(value, fallback = ADMIN_ROUTES.applications) {
  if (!value) return fallback;
  try {
    const url = new URL(value, window.location.origin);
    return url.origin === window.location.origin && url.pathname.startsWith("/admin/") ? `${url.pathname}${url.search}${url.hash}` : fallback;
  } catch {
    return fallback;
  }
}

function loginUrl() {
  const next = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  return `${ADMIN_ROUTES.login}?next=${encodeURIComponent(next)}`;
}

export async function requireAdmin({ redirect = true } = {}) {
  const session = await getAdminSession().catch(() => null);
  if (!session && redirect) navigate(loginUrl(), { replace: true });
  return session;
}

/** ชื่อผู้ใช้ล่าสุดในแท็บนี้ ใช้แสดงมุมขวาบนทันทีระหว่างตรวจ session (ไม่ใช่ข้อมูลสิทธิ์) */
const USER_HINT_KEY = "jianhua:admin:user-hint";
const readUserHint = () => { try { return sessionStorage.getItem(USER_HINT_KEY) || ""; } catch { return ""; } };
const writeUserHint = (name) => { try { sessionStorage.setItem(USER_HINT_KEY, name); } catch { /* ไม่จำได้ = แสดงว่างไว้ก่อน */ } };

/**
 * วาดโครงหน้า CMS (แถบบน เมนู หัวหน้า) ทันที แล้วค่อยตรวจ session
 * ไม่ได้ login = พาไปหน้า login และคืน null · ผ่าน = คืนพื้นที่เนื้อหา (ให้หน้าใส่ loading ของข้อมูลเอง)
 */
export async function mountProtectedAdminLayout(options = {}) {
  let session = null;
  const onUserAction = async (value, item) => {
    if (value === "logout") {
      await adminLogout();
      writeUserHint("");
      navigate(ADMIN_ROUTES.login, { replace: true });
      return;
    }
    if (options.onUserAction?.(value, item, session) === false) return;
    if (value === "profile") openProfileDialog(session, { onSaved: (next) => {
      Object.assign(session, next);
      writeUserHint(next.displayName);
      document.querySelectorAll(".admin-topbar__user-name").forEach((el) => { el.textContent = next.displayName; });
    } });
    if (value === "password") openPasswordDialog();
  };
  const main = mountAdminLayout({
    ...options,
    menu: options.menu || getAdminMenu(),
    brand: adminContent.brand,
    userName: readUserHint(),
    labels: {
      skipToContent: adminContent.skipToContent,
      toggleSidebar: adminContent.toggleSidebar,
      hideSidebar: adminContent.hideSidebar,
      showSidebar: adminContent.showSidebar,
      userMenuLabel: adminContent.userMenuLabel,
      sidebarLabel: adminContent.menu.admissionsHeader,
      ...options.labels,
    },
    userMenu: [
      { value: "profile", label: adminContent.userMenu.profile, icon: "user" },
      { value: "password", label: adminContent.userMenu.password, icon: "key-round" },
      { type: "divider" },
      { value: "logout", label: adminContent.userMenu.logout, icon: "log-out", tone: "danger" },
    ],
    onUserAction,
  });
  // ระหว่างตรวจ session: โครงหน้าแสดงแล้ว พื้นที่ข้อมูลเป็น skeleton
  main.replaceChildren(linesSkeleton());
  session = await requireAdmin();
  main.replaceChildren();
  if (!session) return null;
  const name = session.displayName || session.username;
  writeUserHint(name);
  main._adminLayout.setUserName(name);
  return main;
}

/** เปลี่ยนหัวหน้าหลังโหลดข้อมูล (เช่น ชื่อฟอร์ม) */
export const setAdminHeader = (main, next) => main?._adminLayout?.setHeader(next);

window.addEventListener("pageshow", (event) => {
  if (event.persisted && window.location.pathname.startsWith("/admin/") && window.location.pathname !== ADMIN_ROUTES.login) {
    requireAdmin();
  }
});
