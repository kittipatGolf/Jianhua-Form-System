import { h, uid } from "../../../js/lib/dom.js";

/** หัวข้อกลุ่มฟอร์มในการ์ด (แบบ flush): แถบ primary-subtle เต็มความกว้างการ์ด + เลขสี่เหลี่ยม */
export function sectionCard({ no, title, children }) {
  const titleId = uid("section");
  return h(
    "section",
    { "aria-labelledby": titleId },
    h(
      "header",
      { class: "section-card__head" },
      no !== undefined && h("span", { "aria-hidden": "true", class: "section-card__no t-label" }, String(no)),
      h(
        "div",
        { class: "section-card__titles" },
        h("h2", { id: titleId, class: "t-h3 c-text" }, no !== undefined && h("span", { class: "sr-only" }, `${no}. `), title),
      ),
    ),
    h("div", {}, children),
  );
}
