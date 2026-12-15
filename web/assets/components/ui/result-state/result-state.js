import { h, icon } from "../../../js/lib/dom.js";

/** การ์ดผลลัพธ์ (Figma S13 flow v2): ไอคอน 64 · หัวเรื่อง H1 (มือถือ H2) · เนื้อหา จัดกึ่งกลาง */
export function resultState({ title, description, children } = {}) {
  return h(
    "div",
    { class: "result" },
    icon("check-circle", { size: 64, strokeWidth: 1.5, className: "result__icon" }),
    h(
      "div",
      { class: "result__titles" },
      h("h2", { class: "t-h2 md:t-display c-text" }, title),
      description && h("p", { class: "t-secondary c-muted" }, description),
    ),
    children,
  );
}
