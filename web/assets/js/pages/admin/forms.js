import { copyAdminForm, createAdminForm, deleteAdminForm, errorMessage, listAdminForms, listAdminRounds } from "../../api/index.js";
import { schemaFields } from "../../form-engine/schema.js";
import { h } from "../../lib/dom.js";
import { badge } from "../../../components/ui/badge/badge.js";
import { button } from "../../../components/ui/button/button.js";
import { card } from "../../../components/ui/card/card.js";
import { createInput } from "../../../components/ui/input/input.js";
import { modal } from "../../../components/ui/modal/modal.js";
import { table } from "../../../components/ui/table/table.js";
import { toast } from "../../../components/ui/toast/toast.js";
import { field } from "../../../components/form/field/field.js";
import { adminContent } from "../../admin/content.js";
import { mountProtectedAdminLayout } from "../../admin/guard.js";
import { ADMIN_ROUTES } from "../../admin/routes.js";
import { loadInto, tableSkeleton } from "../../admin/page-states.js";

document.title = `ฟอร์มสมัคร · ${adminContent.brand}`;
const main = await mountProtectedAdminLayout({
  active: "forms", title: "ฟอร์มสมัคร", description: "สร้างฟอร์มไว้ แล้วเลือกไปใช้ในรอบรับสมัคร ฟอร์มเดียวใช้ได้หลายรอบ",
  breadcrumb: [{ label: "หน้าแรก", href: ADMIN_ROUTES.dashboard }, { label: "ระบบรับสมัคร" }, { label: "ฟอร์มสมัคร" }],
  actions: button({ text: "สร้างฟอร์มใหม่", iconLeft: "plus", onClick: openCreate }),
});

const statusMap = {
  draft: { label: "ฉบับร่าง", tone: "secondary" },
  published: { label: "เผยแพร่แล้ว", tone: "success" },
  locked: { label: "ล็อกแล้ว (มีผู้สมัคร)", tone: "secondary" },
};
const listSlot = h("div");
if (main) {
  main.append(h("div", { class: "admin-rounds-notice" }, "ฟอร์มที่มีผู้สมัครแล้วจะถูกล็อก ถ้าต้องการแก้ให้กด “คัดลอก” เป็นฟอร์มใหม่ แล้วเลือกกลับไปใช้ในรอบถัดไป"), card({ className: "admin-list-card", children: listSlot }));
  render();
}

// โหลดใหม่เฉพาะแถวตาราง (หัวหน้าและคำอธิบายอยู่กับที่)
function render() {
  return loadInto(listSlot, async () => {
  const [forms, rounds] = await Promise.all([listAdminForms(), listAdminRounds()]);
  const used = new Set(rounds.map((round) => round.formId));
  const listing = table({ caption: "รายการฟอร์มสมัคร", emptyText: "ยังไม่มีฟอร์ม", rows: forms, columns: [
    { key: "name", label: "ชื่อฟอร์ม", render: (form) => h("strong", {}, form.name) },
    { key: "round", label: "ใช้ในรอบ", render: (form) => rounds.filter((round) => round.formId === form.id).map((round) => `ปีการศึกษา ${round.year}`).join(", ") || "—" },
    { key: "count", label: "ขั้นตอน · ช่อง", render: (form) => `${form.steps?.filter((step) => !step.fixed).length || 0} ขั้น · ${schemaFields(form).length} ช่อง` },
    { key: "status", label: "สถานะฟอร์ม", render: (form) => { const status = statusMap[form.status] || statusMap.draft; return badge({ text: status.label, tone: status.tone, dot: false }); } },
    { key: "actions", label: "", render: (form) => h("div", { class: "data-table__actions" },
      button({ text: "ดูตัวอย่าง", variant: "light", size: "sm", iconLeft: "eye", href: ADMIN_ROUTES.formPreview(form.id) }),
      form.status !== "locked" && button({ text: "แก้ไข", variant: "success", size: "sm", iconLeft: "pencil", href: ADMIN_ROUTES.formEdit(form.id) }),
      button({ text: "คัดลอก", variant: "light", size: "sm", onClick: () => openCopy(form) }),
      !used.has(form.id) && form.status === "draft" && button({ text: "ลบ", variant: "danger", size: "sm", iconLeft: "trash", onClick: () => openDelete(form) }),
    ) },
  ] });
    return listing.el;
  }, { skeleton: () => tableSkeleton(["ชื่อฟอร์ม","ใช้ในรอบ","ขั้นตอน · ช่อง","สถานะฟอร์ม",""]) });
}

function nameDialog({ title, value, helper, submitLabel, onSubmit }) {
  let name = value;
  let dialog;
  const nameField = field({ label: "ชื่อฟอร์ม", required: true, helper, control: (a) => createInput({ ...a, value, onInput: (next) => { name = next; nameField.setError(""); } }) });
  dialog = modal({ title, body: nameField.el, onClose: () => dialog.close(), footer: [button({ text: "ยกเลิก", variant: "secondary", onClick: () => dialog.close() }), button({ text: submitLabel, onClick: async () => {
    if (!name.trim()) return nameField.setError("กรุณาระบุชื่อฟอร์ม");
    const result = await onSubmit(name.trim());
    dialog.close();
    if (result?.id) location.href = ADMIN_ROUTES.formEdit(result.id);
  } })] });
  dialog.open();
}

function openCreate() {
  nameDialog({ title: "สร้างฟอร์มใหม่", value: `ฟอร์มรับสมัคร ${new Date().getFullYear() + 544}`, helper: "ตั้งชื่อให้รู้ว่าใช้กับรอบไหน เช่น ฟอร์มรับสมัคร 2572 · แก้ชื่อได้ภายหลังที่หน้าแก้ฟอร์ม", submitLabel: "สร้างฟอร์ม", onSubmit: (name) => createAdminForm({ name }) });
}

function openCopy(form) {
  nameDialog({ title: "คัดลอกฟอร์ม", value: `${form.name} (สำเนา)`, helper: `คัดลอกขั้นตอน ช่อง และเงื่อนไขทั้งหมดจาก “${form.name}” ฟอร์มเดิมไม่เปลี่ยน`, submitLabel: "คัดลอกฟอร์ม", onSubmit: (name) => copyAdminForm(form.id, { name }) });
}

function openDelete(form) {
  let dialog;
  dialog = modal({ title: `ลบฟอร์ม "${form.name}"`, role: "alertdialog", accent: true, body: h("p", {}, "ฟอร์มนี้ยังไม่ใช้รับสมัคร จึงลบได้และกู้คืนไม่ได้"), onClose: () => dialog.close(), footer: [button({ text: "ยกเลิก", variant: "secondary", onClick: () => dialog.close() }), button({ text: "ลบฟอร์ม", variant: "danger", onClick: async () => {
    try { await deleteAdminForm(form.id); dialog.close(); toast.show({ type: "success", message: `ลบฟอร์ม "${form.name}" แล้ว` }); await render(); }
    catch (error) { toast.show({ type: "error", message: errorMessage(error) }); }
  } })] });
  dialog.open();
}
