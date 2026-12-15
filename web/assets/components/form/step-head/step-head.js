import { h } from "../../../js/lib/dom.js";

/**
 * หัวข้อขั้นตอนแบบมีเลข (Figma S11 "Step head"): วงกลมเลข · หัวข้อ · ป้าย (ไม่บังคับ) · คำอธิบาย
 * stepHead({ no: 2, title: "แนบหลักฐาน…", tag: "จำเป็น", description: "…" })
 */
export function stepHead({ no, title, tag, description, id }) {
  return h(
    "div",
    { class: "step-head" },
    h(
      "div",
      { class: "step-head__row" },
      h("span", { "aria-hidden": "true", class: "step-head__no t-label" }, String(no)),
      h("h2", { id, class: "t-h3 c-text" }, title),
      tag && h("span", { class: "step-head__tag t-label" }, tag),
    ),
    description && h("p", { class: "t-secondary c-muted" }, description),
  );
}
