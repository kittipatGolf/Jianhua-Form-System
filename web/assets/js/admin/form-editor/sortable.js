/**
 * ลากเรียงลำดับในตัวแก้ฟอร์ม (ขั้น · Section · ช่อง · Group) ด้วย HTML drag and drop
 * - draggable(row, handle, payload): ลากได้เมื่อกดที่จับ (handle) เท่านั้น · ส่วนอื่นของแถวยังกดเลือกได้ตามปกติ
 * - dropTarget(el, { accepts, onDrop, mode }): ที่วาง · mode "between" = ก่อน/หลังแถว (แนวตั้ง) · "beside" = ก่อน/หลังแนวนอน (แท็บขั้น)
 *   · "inside" = ต่อท้ายในกล่อง · แถวที่รับของได้หยุด event ไว้ ที่วางชั้นนอกจึงไม่ทำงานซ้อน
 * ขั้น · Section · Group ย้ายด้วยเมนู ⋯ "ย้ายขึ้น / ย้ายลง" ได้ด้วย · แถวช่องไม่มีเมนู ⋯ ตามแบบ Figma (หลังบ้านใช้บนคอม): ย้ายด้วยการลาก หรือเปลี่ยน "อยู่ใน" ในแผงตั้งค่า
 */
import { h, icon } from "../../lib/dom.js";

let current = null;

const clearMarks = () => document.querySelectorAll("[data-drop]").forEach((el) => el.removeAttribute("data-drop"));

/** ที่จับลาก (ไอคอน grip) */
export function dragHandle(label) {
  return h("span", { class: "admin-drag-handle", title: label, "aria-hidden": "true" }, icon("grip-vertical", { size: "sm" }));
}

export function draggable(row, handle, payload) {
  const release = () => { row.draggable = false; };
  handle.addEventListener("pointerdown", () => { row.draggable = true; });
  handle.addEventListener("pointerup", release);
  row.addEventListener("dragstart", (event) => {
    if (!row.draggable) return;
    event.stopPropagation();
    current = payload;
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", payload.id);
    // ให้เบราว์เซอร์ถ่ายภาพแถวก่อน แล้วค่อยทำให้จาง
    requestAnimationFrame(() => row.classList.add("admin-dragging"));
  });
  row.addEventListener("dragend", () => {
    release();
    current = null;
    row.classList.remove("admin-dragging");
    clearMarks();
  });
}

export function dropTarget(el, { accepts, onDrop, mode = "between" }) {
  const position = (event) => {
    if (mode === "inside") return "inside";
    const box = el.getBoundingClientRect();
    if (mode === "beside") return event.clientX < box.left + box.width / 2 ? "before" : "after";
    return event.clientY < box.top + box.height / 2 ? "before" : "after";
  };
  el.addEventListener("dragover", (event) => {
    if (!current || !accepts(current)) return;
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = "move";
    const where = position(event);
    if (el.dataset.drop !== where) {
      clearMarks();
      el.dataset.drop = where;
    }
  });
  el.addEventListener("dragleave", (event) => {
    if (!el.contains(event.relatedTarget)) el.removeAttribute("data-drop");
  });
  el.addEventListener("drop", (event) => {
    if (!current || !accepts(current)) return;
    event.preventDefault();
    event.stopPropagation();
    const payload = current;
    const where = position(event);
    current = null;
    clearMarks();
    onDrop(payload, where);
  });
}
