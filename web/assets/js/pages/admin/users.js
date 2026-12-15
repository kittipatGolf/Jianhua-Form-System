/** ผู้ใช้หลังบ้าน: รายการบัญชี · เพิ่ม/แก้ไข (popup) · เปิด/ปิดใช้งาน · ลบ */
import { createAdminUser, deleteAdminUser, errorMessage, getAdminSession, listAdminUsers, updateAdminUser } from "../../api/index.js";
import { adminContent } from "../../admin/content.js";
import { mountProtectedAdminLayout } from "../../admin/guard.js";
import { loadInto, tableSkeleton } from "../../admin/page-states.js";
import { ADMIN_ROUTES } from "../../admin/routes.js";
import { h } from "../../lib/dom.js";
import { alert } from "../../../components/ui/alert/alert.js";
import { badge } from "../../../components/ui/badge/badge.js";
import { button, updateButton } from "../../../components/ui/button/button.js";
import { card } from "../../../components/ui/card/card.js";
import { confirmAction } from "../../../components/ui/confirm-modal/confirm-modal.js";
import { createInput } from "../../../components/ui/input/input.js";
import { modal } from "../../../components/ui/modal/modal.js";
import { createRadioGroup } from "../../../components/ui/radio/radio.js";
import { createSwitch } from "../../../components/ui/switch/switch.js";
import { table } from "../../../components/ui/table/table.js";
import { toast } from "../../../components/ui/toast/toast.js";
import { field } from "../../../components/form/field/field.js";

const copy = adminContent.users;
document.title = `${copy.title} · ${adminContent.brand}`;
const main = await mountProtectedAdminLayout({
  active: "users",
  title: copy.title,
  breadcrumb: [{ label: "หน้าแรก", href: ADMIN_ROUTES.dashboard }, { label: adminContent.menu.adminHeader }, { label: copy.title }],
  actions: button({ text: copy.add, iconLeft: "plus", onClick: () => openDialog() }),
});
const session = await getAdminSession();
// โครงหน้า (การ์ดตาราง การ์ดสิทธิ์) วาดทันที · โหลดเฉพาะจำนวนบัญชีและแถวตาราง
const totalSlot = h("p", { class: "c-muted" });
const listSlot = h("div");
if (main) {
  main.append(h("div", { class: "admin-stack" },
    totalSlot,
    card({ className: "admin-list-card", children: listSlot }),
    card({ title: copy.permissions, children: h("dl", { class: "admin-detail-list" }, h("dt", {}, copy.admin), h("dd", {}, copy.adminHint), h("dt", {}, copy.staff), h("dd", {}, copy.staffHint)) })));
  load();
}

function load() {
  totalSlot.textContent = "";
  return loadInto(listSlot, async () => render(await listAdminUsers()), { skeleton: () => tableSkeleton(copy.columns, 3) });
}

function render(users) {
  const activeCount = users.filter((user) => user.active !== false).length;
  totalSlot.textContent = copy.total(users.length, activeCount);
  const listing = table({
    caption: copy.title,
    rows: users,
    columns: [
      { key: "displayName", label: copy.columns[0], render: (user) => h("span", {}, h("strong", {}, user.displayName || "—"), user.id === session?.id && h("span", { class: "c-muted" }, ` · ${copy.you}`)) },
      { key: "username", label: copy.columns[1] },
      { key: "role", label: copy.columns[2], render: (user) => user.role || copy.staff },
      { key: "active", label: copy.columns[3], render: (user) => badge({ text: user.active === false ? copy.inactive : copy.active, tone: user.active === false ? "secondary" : "success" }) },
      { key: "actions", label: copy.columns[4], render: (user) => h(
        "div",
        { class: "data-table__actions" },
        button({ text: adminContent.actions.edit, variant: "success", size: "sm", iconLeft: "pencil", onClick: () => openDialog(user) }),
        button({ text: "", variant: "ghost", size: "sm", iconLeft: "trash", disabled: user.id === session?.id, attrs: { "aria-label": `${adminContent.actions.delete} ${user.displayName}` }, onClick: () => remove(user) }),
      ) },
    ],
  });
  return listing.el;
}

async function remove(user) {
  const ok = await confirmAction({ title: copy.deleteTitle, description: copy.deleteBody(user.displayName || user.username), confirmLabel: copy.deleteTitle, tone: "danger" });
  if (!ok) return;
  try {
    await deleteAdminUser(user.id);
    toast.show({ type: "success", message: copy.deleted });
    load();
  } catch (error) {
    toast.show({ type: "error", message: errorMessage(error) });
  }
}

function openDialog(user) {
  const editing = Boolean(user);
  const draft = { displayName: user?.displayName || "", username: user?.username || "", role: user?.role || copy.staff, active: user?.active !== false };
  const nameField = field({ label: copy.displayName, required: true, control: (a) => createInput({ ...a, value: draft.displayName, placeholder: copy.displayNamePlaceholder, onInput: (value) => { draft.displayName = value; nameField.setError(""); } }) });
  const userField = field({ label: copy.username, required: true, helper: copy.usernameHint, control: (a) => createInput({ ...a, value: draft.username, readOnly: editing, autoComplete: "off", onInput: (value) => { draft.username = value; userField.setError(""); } }) });
  const roleField = field({ label: copy.role, required: true, control: (a) => createRadioGroup({ ...a, name: "admin-role", variant: "boxed", value: draft.role, options: [{ value: copy.admin, label: copy.admin }, { value: copy.staff, label: copy.staff }], onChange: (value) => { draft.role = value; } }) });
  const isSelf = user?.id === session?.id;
  const active = createSwitch({ label: copy.activeSwitch, checked: draft.active, disabled: isSelf, disabledReason: isSelf ? copy.you : undefined, onChange: (value) => { draft.active = value; } });
  const errorSlot = h("div");
  let dialog;
  const submit = button({ text: editing ? adminContent.actions.save : copy.add, onClick: async () => {
    errorSlot.replaceChildren();
    let ok = true;
    if (!draft.displayName.trim()) { nameField.setError(adminContent.account.required); ok = false; }
    if (!editing && !/^[a-zA-Z0-9._]{3,}$/.test(draft.username)) { userField.setError(copy.usernameInvalid); ok = false; }
    if (!ok) return;
    updateButton(submit, { loading: true });
    try {
      if (editing) await updateAdminUser(user.id, { displayName: draft.displayName.trim(), role: draft.role, active: draft.active });
      else await createAdminUser({ displayName: draft.displayName.trim(), username: draft.username, role: draft.role, active: draft.active });
      dialog.close();
      toast.show({ type: "success", message: editing ? copy.saved : copy.created });
      load();
    } catch (error) {
      errorSlot.replaceChildren(alert({ type: "danger", text: errorMessage(error) }));
    } finally {
      updateButton(submit, { loading: false });
    }
  } });
  dialog = modal({
    title: editing ? copy.editTitle : copy.add,
    size: "lg",
    body: h("div", { class: "admin-modal-form" }, errorSlot, nameField.el, userField.el, roleField.el, active.el, !editing && alert({ type: "info", text: copy.newPasswordNote })),
    onClose: () => dialog.close(),
    footer: [button({ text: adminContent.actions.cancel, variant: "secondary", onClick: () => dialog.close() }), submit],
  });
  dialog.open();
}
