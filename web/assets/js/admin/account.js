/** popup โปรไฟล์ และเปลี่ยนรหัสผ่าน จากเมนูผู้ใช้มุมขวาบน (ใช้ได้ทุกหน้าของ CMS) */
import { changeAdminPassword, errorMessage, updateAdminProfile } from "../api/index.js";
import { h } from "../lib/dom.js";
import { alert } from "../../components/ui/alert/alert.js";
import { button, updateButton } from "../../components/ui/button/button.js";
import { createInput } from "../../components/ui/input/input.js";
import { modal } from "../../components/ui/modal/modal.js";
import { toast } from "../../components/ui/toast/toast.js";
import { field } from "../../components/form/field/field.js";
import { adminContent } from "./content.js";

const copy = adminContent.account;

function formDialog({ title, fields, submitLabel, onSubmit }) {
  const errorSlot = h("div");
  let dialog;
  const submit = button({ text: submitLabel });
  const form = h("form", { class: "admin-modal-form", novalidate: true }, errorSlot, fields.map((item) => item.el));
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    errorSlot.replaceChildren();
    updateButton(submit, { loading: true });
    try {
      if (await onSubmit()) dialog.close();
    } catch (error) {
      errorSlot.replaceChildren(alert({ type: "danger", text: errorMessage(error) }));
    } finally {
      updateButton(submit, { loading: false });
    }
  });
  submit.addEventListener("click", (event) => { event.preventDefault(); form.requestSubmit(); });
  dialog = modal({ title, size: "md", body: form, onClose: () => dialog.close(), footer: [button({ text: adminContent.actions.cancel, variant: "secondary", onClick: () => dialog.close() }), submit] });
  dialog.open();
  form.querySelector("input:not([readonly])")?.focus();
}

export function openProfileDialog(session, { onSaved } = {}) {
  let displayName = session.displayName || "";
  const nameField = field({ label: copy.displayName, required: true, control: (a) => createInput({ ...a, value: displayName, autoComplete: "name", onInput: (value) => { displayName = value; nameField.setError(""); } }) });
  const fields = [
    nameField,
    field({ label: copy.username, control: (a) => createInput({ ...a, value: session.username, readOnly: true }) }),
    field({ label: copy.role, control: (a) => createInput({ ...a, value: session.role || "", readOnly: true }) }),
  ];
  formDialog({
    title: copy.profileTitle,
    fields,
    submitLabel: adminContent.actions.save,
    onSubmit: async () => {
      if (!displayName.trim()) { nameField.setError(copy.required); return false; }
      const next = await updateAdminProfile({ displayName: displayName.trim() });
      toast.show({ type: "success", message: copy.profileSaved });
      onSaved?.(next);
      return true;
    },
  });
}

export function openPasswordDialog() {
  const values = { currentPassword: "", newPassword: "", confirm: "" };
  const make = (key, label, helper, autoComplete) => {
    const item = field({ label, required: true, helper, control: (a) => createInput({ ...a, type: "password", autoComplete, onInput: (value) => { values[key] = value; item.setError(""); } }) });
    return item;
  };
  const current = make("currentPassword", copy.currentPassword, undefined, "current-password");
  const next = make("newPassword", copy.newPassword, copy.newPasswordHint, "new-password");
  const confirm = make("confirm", copy.confirmPassword, undefined, "new-password");
  formDialog({
    title: copy.passwordTitle,
    fields: [current, next, confirm],
    submitLabel: copy.passwordTitle,
    onSubmit: async () => {
      let ok = true;
      if (!values.currentPassword) { current.setError(copy.required); ok = false; }
      if (!(values.newPassword.length >= 8 && /[a-zA-Z]/.test(values.newPassword) && /\d/.test(values.newPassword))) { next.setError(copy.passwordWeak); ok = false; }
      if (values.confirm !== values.newPassword) { confirm.setError(copy.passwordMismatch); ok = false; }
      if (!ok) return false;
      await changeAdminPassword({ currentPassword: values.currentPassword, newPassword: values.newPassword });
      toast.show({ type: "success", message: copy.passwordSaved });
      return true;
    },
  });
}
