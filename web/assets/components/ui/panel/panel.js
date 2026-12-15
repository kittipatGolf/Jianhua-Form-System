import { cx, h } from "../../../js/lib/dom.js";

/** กล่องพื้นเทาอ่อน สำหรับข้อความที่ต้องอ่าน */
export const panel = (children, className) => h("div", { class: cx("panel", className) }, children);
