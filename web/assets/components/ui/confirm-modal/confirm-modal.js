import { button, updateButton } from "../button/button.js";
import { h } from "../../../js/lib/dom.js";
import { modal } from "../modal/modal.js";

/**
 * โมดัลยืนยัน (ขนาดเล็ก · alertdialog · ปุ่มยกเลิกได้ focus ก่อน)
 * const c = confirmModal({...}); c.open(); c.setLoading(true)
 */
export function confirmModal({
  title,
  description,
  confirmLabel = "ยืนยัน",
  cancelLabel = "ยกเลิก",
  tone = "default",
  cancelVariant = "secondary",
  size = "sm",
  onConfirm = () => {},
  onCancel = () => {},
}) {
  let loading = false;
  const close = () => {
    if (!loading) onCancel();
  };
  const cancelButton = button({ text: cancelLabel, variant: cancelVariant, onClick: close, attrs: { autofocus: true } });
  const confirmButton = button({ text: confirmLabel, variant: tone === "danger" ? "danger" : "primary", onClick: () => onConfirm() });
  const m = modal({
    title,
    size,
    role: "alertdialog",
    hideCloseButton: true,
    onClose: close,
    body: description && h("p", { class: "c-muted" }, description),
    footer: [cancelButton, confirmButton],
  });
  return {
    ...m,
    setLoading(value) {
      loading = value;
      m.setDisableBackdropClose(value);
      updateButton(cancelButton, { disabled: value });
      updateButton(confirmButton, { loading: value });
    },
  };
}

/** Popup ยืนยันที่ใช้ซ้ำ: คืน true เมื่อยืนยัน และ false เมื่อยกเลิก/กด Esc/คลิก backdrop */
export function confirmAction(options = {}) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      instance.close();
      resolve(value);
    };
    const instance = confirmModal({
      ...options,
      onCancel: () => finish(false),
      onConfirm: () => finish(true),
    });
    instance.open();
  });
}
