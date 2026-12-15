import { cx, h, icon } from "../../../js/lib/dom.js";

const ALERT_ICON = { info: "info", primary: "info", warning: "alert-circle", error: "x-circle", danger: "x-circle", success: "check-circle" };

/** กล่องแจ้งเตือนในหน้า (Figma "Alert" node 52:379): เส้นซ้าย 4px + ไอคอนในวงกลมขาว */
export function alert({ type = "info", title, text, dismissible = false, closeLabel = "ปิด", onDismiss = () => {}, className } = {}) {
  const root = h(
    "div",
    { role: ["error", "danger"].includes(type) ? "alert" : "status", class: cx("alert", `alert--${type}`, className) },
    h("span", { "aria-hidden": "true", class: "alert__icon" }, icon(ALERT_ICON[type])),
    h(
      "div",
      { class: "alert__body" },
      title && h("p", { class: "alert__title" }, title),
      text && h("div", { class: "alert__text" }, text),
    ),
    dismissible && h("button", { type: "button", "aria-label": closeLabel, class: "alert__close focus-ring", onClick: () => { root.remove(); onDismiss(); } }, icon("x", { size: "sm" })),
  );
  return root;
}
