import { cx, h, uid } from "../../../js/lib/dom.js";

/** การ์ด CMS: หัวเรื่อง/ส่วนขวาเป็น option และ body padding 20 */
export function card({ title, actions, children, className, bodyClassName } = {}) {
  const titleId = title ? uid("card-title") : undefined;
  return h(
    "section",
    { "aria-labelledby": titleId, class: cx("card", className) },
    title && h("header", { class: "card__header" }, h("h2", { id: titleId, class: "card__title" }, title), actions && h("div", { class: "card__actions" }, actions)),
    h("div", { class: cx("card__body", bodyClassName) }, children),
  );
}
