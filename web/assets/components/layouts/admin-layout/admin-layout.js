import { cx, h, icon } from "../../../js/lib/dom.js";
import { dropdownMenu } from "../../ui/dropdown-menu/dropdown-menu.js";
import { pageHeader } from "../page-header/page-header.js";

function sidebarItem(item, active) {
  if (item.type === "header") return h("div", { class: "admin-sidebar__header" }, item.label);
  const childActive = item.children?.some((child) => child.id === active);
  if (item.type === "parent") {
    if (!item.children?.length && item.href) {
      return h(
        "a",
        { href: item.href, class: cx("admin-sidebar__item", item.id === active && "admin-sidebar__item--active") },
        h("span", { "aria-hidden": "true", class: "admin-sidebar__bullet" }),
        h("span", { class: "admin-sidebar__label" }, item.label),
        icon("chevron-right", { size: "sm" }),
      );
    }
    const expanded = childActive;
    const groupId = `sidebar-${item.id}`;
    const button = h(
      "button",
      { type: "button", "aria-expanded": expanded ? "true" : "false", "aria-controls": groupId, class: cx("admin-sidebar__item", "admin-sidebar__item--parent", childActive && "admin-sidebar__item--active") },
      h("span", { "aria-hidden": "true", class: "admin-sidebar__bullet" }),
      h("span", { class: "admin-sidebar__label" }, item.label),
      icon("chevron-down", { size: "sm", className: "admin-sidebar__chevron" }),
    );
    const children = h(
      "div",
      { id: groupId, hidden: !expanded, class: "admin-sidebar__sub" },
      (item.children || []).map((child) => h("a", { href: child.href, class: cx("admin-sidebar__sub-item", child.id === active && "admin-sidebar__sub-item--active") }, child.label)),
    );
    button.addEventListener("click", () => {
      children.hidden = !children.hidden;
      button.setAttribute("aria-expanded", children.hidden ? "false" : "true");
    });
    return h("div", { class: "admin-sidebar__group" }, button, children);
  }
  return h(
    "a",
    { href: item.href, class: cx("admin-sidebar__item", item.id === active && "admin-sidebar__item--active") },
    h("span", { "aria-hidden": "true", class: "admin-sidebar__bullet" }),
    h("span", { class: "admin-sidebar__label" }, item.label),
  );
}

/** สร้าง shell ทั้งหน้าและคืนพื้นที่เนื้อหาให้ page module append ต่อ */
export function mountAdminLayout({
  active,
  title,
  description,
  actions,
  breadcrumb,
  menu = [],
  brand = "",
  logoSrc = "/images/logo.png",
  userName = "",
  userMenu = [],
  onUserAction = () => {},
  labels = {},
} = {}) {
  document.documentElement.dataset.theme = "cms";
  document.body.classList.add("admin-body");
  const contentId = "admin-main";
  const skip = h("a", { href: `#${contentId}`, class: "admin-skip-link focus-ring" }, labels.skipToContent);
  // ปุ่ม hamburger ซ่อน/แสดงเมนูด้านข้าง · ชื่อปุ่มและ tooltip เปลี่ยนตามสถานะ
  const toggle = h("button", { type: "button", class: "admin-topbar__toggle focus-ring" }, icon("menu", { size: 24 }));
  const userTrigger = h(
    "button",
    { type: "button", "aria-label": labels.userMenuLabel, class: "admin-topbar__user-trigger focus-ring" },
    h("span", { class: "admin-topbar__avatar", "aria-hidden": "true" }),
    h("span", { class: "admin-topbar__user-name" }, userName),
    icon("chevron-down", { size: "sm" }),
  );
  const userDropdown = dropdownMenu({ trigger: userTrigger, label: labels.userMenuLabel, items: userMenu, onSelect: onUserAction });
  const topbar = h(
    "header",
    { class: "admin-topbar" },
    h("div", { class: "admin-topbar__brand" }, h("img", { src: logoSrc, alt: "", width: 24, height: 24 }), h("span", {}, brand)),
    toggle,
    h("div", { class: "admin-topbar__spacer" }),
    userDropdown.el,
  );
  const sidebar = h("aside", { class: "admin-sidebar" }, h("nav", { "aria-label": labels.sidebarLabel }, menu.map((item) => sidebarItem(item, active))));
  let header = pageHeader({ title, description, actions, breadcrumb });
  const mainContent = h("div", { class: "admin-content" });
  const main = h("main", { id: contentId, tabIndex: -1, class: "admin-main" }, header, mainContent);
  const body = h("div", { class: "admin-shell__body" }, sidebar, main);
  const shell = h("div", { class: "admin-shell" }, topbar, body);
  const setCollapsed = (collapsed) => {
    shell.classList.toggle("admin-shell--sidebar-collapsed", collapsed);
    toggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
    const text = collapsed ? labels.showSidebar || labels.toggleSidebar : labels.hideSidebar || labels.toggleSidebar;
    toggle.setAttribute("aria-label", text);
    toggle.title = text;
  };
  setCollapsed(window.matchMedia("(width < 64rem)").matches);
  toggle.addEventListener("click", () => setCollapsed(!shell.classList.contains("admin-shell--sidebar-collapsed")));
  document.body.replaceChildren(skip, shell);
  /** เปลี่ยนหัวหน้า (ชื่อ คำอธิบาย ปุ่ม breadcrumb) หลังโหลดข้อมูล โดยไม่วาดเมนูและแถบบนใหม่ */
  const setHeader = (next = {}) => {
    const updated = pageHeader({ title, description, actions, breadcrumb, ...next });
    header.replaceWith(updated);
    header = updated;
  };
  /** เปลี่ยนชื่อผู้ใช้มุมขวาบน */
  const setUserName = (name) => { userTrigger.querySelector(".admin-topbar__user-name").textContent = name; };
  mainContent._adminLayout = { shell, sidebar, topbar, setCollapsed, setHeader, setUserName };
  return mainContent;
}
