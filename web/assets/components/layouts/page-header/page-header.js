import { cx, h, icon } from "../../../js/lib/dom.js";

/** หัวหน้า CMS: title/description/actions + breadcrumb สูง 40 */
export function pageHeader({ title, description, actions, breadcrumb = [], className } = {}) {
  const crumbs = breadcrumb.map((item, index) => {
    const current = index === breadcrumb.length - 1;
    return h(
      "li",
      { class: cx("admin-page-header__crumb", current && "admin-page-header__crumb--current") },
      index > 0 && h("span", { "aria-hidden": "true", class: "admin-page-header__separator" }, "/"),
      current ? h("span", { "aria-current": "page" }, item.label) : h("a", { href: item.href }, index === 0 && icon("home", { size: "sm" }), item.label),
    );
  });
  return h(
    "header",
    { class: cx("admin-page-header", className) },
    h("div", { class: "admin-page-header__title-row" }, h("div", { class: "admin-page-header__copy" }, h("h1", { class: "admin-page-header__title" }, title), description && h("div", { class: "admin-page-header__description" }, description)), actions && h("div", { class: "admin-page-header__actions" }, actions)),
    h("nav", { "aria-label": "breadcrumb", class: "admin-page-header__breadcrumb" }, h("ol", {}, crumbs)),
  );
}
