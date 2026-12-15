import { cx, h, icon } from "../../../js/lib/dom.js";

const TAG = {
  required: { text: "บังคับ", className: "doc-item__tag--required" },
  optional: { text: "ถ้ามี", className: "doc-item__tag--optional" },
};

/** รายการเอกสารที่ต้องเตรียม (Figma "DocChecklistItem" node 53:534) ใช้ใน <ul> */
export function docItem({ title, tag, description }) {
  return h(
    "li",
    { class: "doc-item" },
    icon("file"),
    h(
      "div",
      { class: "doc-item__text" },
      h("span", { class: "t-body c-text" }, title),
      description && h("span", { class: "t-secondary c-muted" }, description),
    ),
    h("span", { class: cx("doc-item__tag", TAG[tag].className) }, TAG[tag].text),
  );
}
