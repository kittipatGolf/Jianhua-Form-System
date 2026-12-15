import { h, uid } from "../../../js/lib/dom.js";

/**
 * การ์ดเนื้อหาของหน้าฟอร์ม (Figma "Template/Form step"): เส้นบนสีเข้ม 4px · หัวเรื่อง · เนื้อหา · ส่วนท้าย
 * ไม่ส่ง title = ไม่มีส่วนหัว (หน้าชำระเงิน / มอบตัว)
 */
export function formSheet({ header, title, description, body, footer }) {
  const titleId = uid("sheet");
  const titleEl = title ? h("h2", { id: titleId, class: "t-h3 md:t-h2 c-text" }, title) : null;
  let descEl = description ? h("p", { class: "t-secondary c-muted" }, description) : null;
  const el = h(
    "div",
    { class: "form-sheet" },
    header && h("div", { class: "form-sheet__header" }, header),
    h(
      "section",
      { "aria-labelledby": title ? titleId : undefined, class: "form-sheet__card" },
      h("div", { "aria-hidden": "true", class: "form-sheet__topline" }),
      title ? h("header", { class: "form-sheet__title" }, titleEl, descEl) : h("div", { class: "form-sheet__spacer" }),
      h("div", { class: "form-sheet__body" }, body),
      footer,
    ),
  );
  return {
    el,
    /** เปลี่ยนคำอธิบายใต้หัวเรื่อง (หน้าพิมพ์: เลขที่ใบสมัครหลังโหลด) */
    setDescription(text) {
      if (!titleEl) return;
      descEl?.remove();
      descEl = text ? h("p", { class: "t-secondary c-muted" }, text) : null;
      if (descEl) titleEl.after(descEl);
    },
  };
}
