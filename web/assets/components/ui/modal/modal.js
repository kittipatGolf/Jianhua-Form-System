import { button } from "../button/button.js";
import { cx, h, icon, keepWords } from "../../../js/lib/dom.js";

/**
 * โมดัลบน native <dialog> (showModal): เบราว์เซอร์จัดการ focus trap, Esc และคืนโฟกัสให้ · ล็อกการเลื่อนหน้าระหว่างเปิด
 * const m = modal({ title, body, footer, ... }); m.open(); m.close()
 * accent: true = เส้นบนเข้ม 4px แบบ ConfirmModal ใน Figma
 */

export function modal({
  title,
  eyebrow,
  body,
  footer,
  size = "md",
  hideCloseButton = false,
  disableBackdropClose = false,
  role,
  accent = false,
  className,
  onClose = () => {},
} = {}) {
  const titleId = `modal-${Math.random().toString(36).slice(2, 8)}`;
  const dialog = h("dialog", {
    role,
    "aria-labelledby": titleId,
    class: cx("modal", size === "sm" && "modal--sm", accent && "modal--accent", className),
  });
  const state = { disableBackdropClose };

  dialog.addEventListener("cancel", (e) => {
    // Esc: ให้ผู้เรียกเป็นคนปิด
    e.preventDefault();
    onClose();
  });
  dialog.addEventListener("click", (e) => {
    if (!state.disableBackdropClose && e.target === dialog) onClose();
  });

  dialog.append(
    h(
      "div",
      { class: "modal__inner" },
      h(
        "div",
        { class: "modal__head" },
        h(
          "div",
          { class: "modal__heading" },
          eyebrow,
          h("h2", { id: titleId, class: "t-h3" }, typeof title === "string" ? keepWords(title) : title),
        ),
        !hideCloseButton &&
          h("button", { type: "button", "aria-label": "ปิด", class: "modal__close focus-ring", onClick: onClose }, icon("x")),
      ),
      body && h("div", { class: "modal__body" }, body),
      footer && h("div", { class: "modal__foot" }, footer),
    ),
  );
  document.body.append(dialog);

  let previousOverflow = "";
  return {
    el: dialog,
    open() {
      if (dialog.open) return;
      previousOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = "hidden";
      dialog.showModal();
      dialog.querySelector("[autofocus]")?.focus();
    },
    close() {
      if (!dialog.open) return;
      dialog.close();
      document.documentElement.style.overflow = previousOverflow;
    },
    /** ไม่ให้ปิดด้วยการคลิกพื้นหลัง (เช่น ระหว่างบันทึก) */
    setDisableBackdropClose(value) {
      state.disableBackdropClose = value;
    },
  };
}
