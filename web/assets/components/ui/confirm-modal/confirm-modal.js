import { button, updateButton } from "../button/button.js";
import { h } from "../../../js/lib/dom.js";
import { modal } from "../modal/modal.js";

/**
 * โมดัลยืนยัน (ขนาดเล็ก · alertdialog · ปุ่มยกเลิกได้ focus ก่อน)
 * const c = confirmModal({...}); c.open(); c.setLoading(true)
 */
export function confirmModal({ title, description, confirmLabel = "ยืนยัน", cancelLabel = "ยกเลิก", onConfirm, onCancel }) {
  let loading = false;
  const close = () => {
    if (!loading) onCancel();
  };
  const cancelButton = button({ text: cancelLabel, variant: "secondary", onClick: close, attrs: { autofocus: true } });
  const confirmButton = button({ text: confirmLabel, onClick: () => onConfirm() });
  const m = modal({
    title,
    size: "sm",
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
