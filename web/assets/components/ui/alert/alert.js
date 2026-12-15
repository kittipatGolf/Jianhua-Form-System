import { cx, h, icon } from "../../../js/lib/dom.js";

const ALERT_ICON = { info: "info", warning: "alert-circle", error: "x-circle", success: "check-circle" };

/** กล่องแจ้งเตือนในหน้า (Figma "Alert" node 52:379): เส้นซ้าย 4px + ไอคอนในวงกลมขาว */
export function alert({ type = "info", title, text, className } = {}) {
  return h(
    "div",
    { role: type === "error" ? "alert" : "status", class: cx("alert", `alert--${type}`, className) },
    h("span", { "aria-hidden": "true", class: "alert__icon" }, icon(ALERT_ICON[type])),
    h(
      "div",
      { class: "alert__body" },
      title && h("p", { class: "alert__title" }, title),
      text && h("div", { class: "alert__text" }, text),
    ),
  );
}
