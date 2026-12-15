import { cx, h } from "../../../js/lib/dom.js";

/** โครงร่างระหว่างโหลด (ซ่อนจาก screen reader) */
export const skeleton = (className) => h("div", { "aria-hidden": "true", class: cx("skeleton", className) });
