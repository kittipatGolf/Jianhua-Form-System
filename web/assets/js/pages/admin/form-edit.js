import { errorMessage, getAdminForm, getFormOptions, publishAdminForm, updateAdminForm } from "../../api/index.js";
import { brokenConditions } from "../../form-engine/conditions.js";
import { FIELD_TYPE_ICONS, canBeConditionSource, conditionValues, createSchemaField, fieldType, schemaFields, validateFormSchema } from "../../form-engine/schema.js";
import { h, icon, replace } from "../../lib/dom.js";
import { alert } from "../../../components/ui/alert/alert.js";
import { badge } from "../../../components/ui/badge/badge.js";
import { button, updateButton } from "../../../components/ui/button/button.js";
import { card } from "../../../components/ui/card/card.js";
import { dropdownMenu } from "../../../components/ui/dropdown-menu/dropdown-menu.js";
import { createInput } from "../../../components/ui/input/input.js";
import { modal } from "../../../components/ui/modal/modal.js";
import { createSelect } from "../../../components/ui/select/select.js";
import { createSwitch } from "../../../components/ui/switch/switch.js";
import { tabs } from "../../../components/ui/tabs/tabs.js";
import { toast } from "../../../components/ui/toast/toast.js";
import { createTextarea } from "../../../components/ui/textarea/textarea.js";
import { field } from "../../../components/form/field/field.js";
import { adminContent } from "../../admin/content.js";
import { mountProtectedAdminLayout, setAdminHeader } from "../../admin/guard.js";
import { loadingState } from "../../admin/page-states.js";
import { ADMIN_ROUTES } from "../../admin/routes.js";
import { conditionsTab, fieldConditionsBlock, openConditionDialog } from "../../admin/form-editor/conditions-ui.js";
import { customFieldNotice, typePicker, typeSelectOptions, typeSettings } from "../../admin/form-editor/field-settings.js";
import { confirmAction } from "../../../components/ui/confirm-modal/confirm-modal.js";

const id = new URLSearchParams(location.search).get("id");
const params = new URLSearchParams(location.search);
const tab = params.get("tab") === "conditions" ? "conditions" : "structure";
const editorCopy = adminContent.formEditor;
const crumbs = (label) => [{ label: "หน้าแรก", href: ADMIN_ROUTES.dashboard }, { label: "ระบบรับสมัคร" }, { label: "ฟอร์มสมัคร", href: ADMIN_ROUTES.forms }, { label }];

document.title = `${editorCopy.loadingTitle} · ${adminContent.brand}`;
// โครงหน้าและปุ่มวาดทันที (ปุ่มปิดไว้จนโหลดฟอร์มเสร็จ) · พื้นที่ตัวแก้เป็น skeleton ระหว่างโหลด
const saveButton = button({ text: "บันทึก", variant: "success", disabled: true, onClick: save });
const publishButton = button({ text: "เผยแพร่ฟอร์ม", iconLeft: "send", disabled: true, onClick: confirmPublish });
const addConditionButton = button({ text: adminContent.conditions.add, iconLeft: "plus", disabled: true, onClick: () => openConditionDialog(ctx) });
const main = await mountProtectedAdminLayout({
  active: "forms",
  title: editorCopy.loadingTitle,
  breadcrumb: crumbs(editorCopy.loadingTitle),
  actions: [button({ text: "ดูตัวอย่างฟอร์ม", variant: "light", iconLeft: "eye", href: ADMIN_ROUTES.formPreview(id) }), saveButton, tab === "conditions" ? addConditionButton : publishButton],
});
if (!main) await new Promise(() => {});
main.replaceChildren(h("div", { class: "admin-editor-loading" }, loadingState(2), h("div", { class: "admin-editor-loading__columns" }, loadingState(8), loadingState(6))));

let [form, formOptions] = await Promise.all([getAdminForm(id).catch(() => null), getFormOptions().catch(() => ({}))]);
if (!form) {
  setAdminHeader(main, { title: "ไม่พบฟอร์ม", breadcrumb: crumbs("ไม่พบฟอร์ม"), actions: null });
  main.replaceChildren(alert({ type: "danger", title: "ไม่พบฟอร์ม", text: "ฟอร์มนี้อาจถูกลบไปแล้ว", action: button({ text: "กลับรายการฟอร์ม", href: ADMIN_ROUTES.forms }) }));
  await new Promise(() => {});
}
form = structuredClone(form);
const locked = form.status === "locked";
let activeStepId = form.steps.find((step) => !step.fixed)?.id || form.steps[0]?.id;
let selected = null;
let renamingStepId = null;
let dirty = false;
let search = "";
const ctx = {
  get form() { return form; },
  locked,
  formOptions,
  markDirty: () => markDirty(),
  render: () => render(),
  notify: (message, type = "success") => toast.show({ type, message }),
  goTo: (targetId) => goTo(targetId),
};
[saveButton, publishButton, addConditionButton].forEach((item) => { item.disabled = locked; });
document.title = `${form.name} · ${adminContent.brand}`;
setAdminHeader(main, {
  title: form.name,
  description: `${form.status === "draft" ? "ฉบับร่าง" : form.status === "published" ? "เผยแพร่แล้ว" : "ล็อกแล้ว"}${form.year ? ` · ใช้ในรอบปีการศึกษา ${form.year}` : ""}${tab === "conditions" ? ` · ${adminContent.conditions.metaCount(form.conditions?.length || 0)}` : ""} · บันทึกล่าสุด ${new Date(form.updatedAt).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })}`,
  breadcrumb: crumbs(form.name),
});
main.replaceChildren();

const unsaved = h("span", { class: "admin-dev-unsaved", hidden: true }, "มีการแก้ไขที่ยังไม่บันทึก");
const editor = h("div", { class: "admin-form-editor" });
if (main) {
  if (locked) main.append(alert({ type: "primary", title: "ฟอร์มนี้ถูกล็อก", text: "ฟอร์มมีผู้สมัครแล้ว จึงเปิดดูได้อย่างเดียว หากต้องการแก้ให้คัดลอกเป็นฟอร์มใหม่" }));
  main.append(h("div", { class: "admin-editor-status" }, unsaved), editor);
  if (params.get("focus") && tab === "structure") goTo(params.get("focus"));
  else render();
}

function markDirty() {
  if (locked) return;
  dirty = true;
  unsaved.hidden = false;
  document.title = `• ${form.name} · ${adminContent.brand}`;
}

function currentStep() { return form.steps.find((step) => step.id === activeStepId); }
function uniqueId(prefix) { return `${prefix}-${crypto.randomUUID?.() ?? Date.now()}`; }

function render() {
  const tabBar = tabs({
    label: "ส่วนของตัวแก้ฟอร์ม", active: tab,
    items: [
      { value: "structure", label: "ขั้นตอนและช่อง", href: ADMIN_ROUTES.formEdit(form.id) },
      { value: "conditions", label: "เงื่อนไข", href: `${ADMIN_ROUTES.formEdit(form.id)}&tab=conditions` },
    ],
  });
  replace(editor, tabBar.el, tab === "conditions" ? conditionsTab(ctx) : h("div", { class: "admin-editor-workspace" }, stepStrip(), h("p", { class: "admin-editor-hint" }, "ลากแท็บเพื่อสลับลำดับ · กดปุ่มจุดสามจุดบนแท็บเพื่อเปลี่ยนชื่อ ย้าย หรือลบ"), h("div", { class: "admin-editor-columns" }, structurePanel(), settingsPanel())));
  if (renamingStepId) editor.querySelector(`[data-rename-step="${renamingStepId}"]`)?.focus();
}

/** วาดใหม่เฉพาะโครงช่องฝั่งซ้าย (ป้ายบังคับ ฯลฯ) · แผงตั้งค่าที่กำลังแก้อยู่ไม่ถูกสร้างใหม่ ปุ่มและ animation จึงไม่กระตุก */
function refreshTree() {
  const tree = editor.querySelector(".admin-editor-columns > :first-child");
  if (tree) tree.replaceWith(structurePanel());
  else render();
}

function stepStrip() {
  const strip = h("div", { class: "admin-step-strip", role: "tablist", "aria-label": "ขั้นของฟอร์ม" });
  form.steps.forEach((step, index) => {
    const active = step.id === activeStepId;
    let nameControl;
    if (renamingStepId === step.id && !step.fixed) {
      const original = step.title;
      nameControl = h("input", { value: step.title, class: "admin-step-rename control focus-ring", dataset: { renameStep: step.id }, onKeydown: (event) => {
        if (event.key === "Enter") { event.preventDefault(); step.title = event.target.value.trim() || original; renamingStepId = null; markDirty(); render(); }
        if (event.key === "Escape") { renamingStepId = null; render(); }
      }, onBlur: () => { step.title = nameControl.value.trim() || original; renamingStepId = null; markDirty(); render(); } });
    } else {
      nameControl = h("button", { type: "button", role: "tab", "aria-selected": active ? "true" : "false", title: step.title, class: "admin-step-tab__select", onClick: () => { activeStepId = step.id; selected = null; render(); } }, h("span", { class: "admin-step-tab__number" }, index + 1), h("span", { class: "admin-step-tab__name" }, step.title), step.fixed && icon("lock", { size: "sm" }));
    }
    const more = !locked && !step.fixed ? stepMenu(step, index) : null;
    strip.append(h("div", { class: `admin-step-tab${active ? " admin-step-tab--active" : ""}` }, nameControl, more));
  });
  if (!locked) strip.append(button({ text: "เพิ่มขั้นตอน", variant: "outline-primary", size: "sm", iconLeft: "plus", onClick: addStep }));
  strip.append(h("span", { class: "admin-step-strip__fixed-note" }, "ขั้นคงที่ สำหรับรอบถัดไป", icon("lock", { size: "sm" }), "ชำระเงิน", icon("lock", { size: "sm" }), "มอบตัว"));
  return strip;
}

function stepMenu(step, index) {
  const hasCore = step.sections?.some((section) => sectionHasCore(section));
  const trigger = button({ text: "", variant: "ghost", size: "sm", iconLeft: "more-horizontal", attrs: { "aria-label": `เมนูขั้น ${step.title}` } });
  return dropdownMenu({ trigger, label: `เมนูขั้น ${step.title}`, items: [
    { value: "rename", label: "เปลี่ยนชื่อขั้น", onSelect: () => { renamingStepId = step.id; render(); } },
    { value: "left", label: "ย้ายไปทางซ้าย", disabled: index === 0, onSelect: () => move(form.steps, index, -1) },
    { value: "right", label: "ย้ายไปทางขวา", disabled: index >= form.steps.findIndex((item) => item.fixed) - 1, onSelect: () => move(form.steps, index, 1) },
    { type: "divider" },
    { value: "delete", label: "ลบขั้น", tone: "danger", disabled: hasCore, description: hasCore ? "ขั้นนี้มีช่องหลักของระบบ ลบไม่ได้" : "", onSelect: () => confirmDelete("step", step) },
  ] }).el;
}

function move(list, index, delta) {
  const target = index + delta;
  if (target < 0 || target >= list.length || list[target]?.fixed) return;
  const before = brokenConditions(form).length;
  [list[index], list[target]] = [list[target], list[index]];
  if (brokenConditions(form).length > before) {
    [list[index], list[target]] = [list[target], list[index]];
    toast.show({ type: "error", message: editorCopy.moveBlocked });
    return;
  }
  markDirty(); render();
}

function addStep() {
  const step = { id: uniqueId("step"), title: "ขั้นใหม่", sections: [] };
  const fixedIndex = form.steps.findIndex((item) => item.fixed);
  form.steps.splice(fixedIndex < 0 ? form.steps.length : fixedIndex, 0, step);
  activeStepId = step.id; selected = null; renamingStepId = step.id; markDirty(); render();
}

function structurePanel() {
  const step = currentStep();
  const filter = search.trim().toLocaleLowerCase("th");
  const searchInput = createInput({ value: search, placeholder: "ค้นหาช่องในขั้นนี้", iconLeft: "search", ariaLabel: "ค้นหาช่องในขั้นนี้", onInput: (value) => { search = value; render(); } });
  const sections = (step.sections || []).filter((section) => !filter || section.title.toLocaleLowerCase("th").includes(filter) || sectionFields(section).some((item) => item.label.toLocaleLowerCase("th").includes(filter)));
  return h("aside", { class: "admin-editor-tree" }, h("header", { class: "admin-editor-tree__head" }, h("strong", {}, `ขั้นที่ ${form.steps.indexOf(step) + 1} · ${step.title}`), h("span", { class: "c-muted" }, `${schemaFields({ steps: [step] }).length} ช่อง · ${step.sections?.length || 0} Section`), searchInput.el), sections.length ? sections.map(sectionNode) : h("div", { class: "admin-editor-empty-state" }, h("strong", {}, filter ? "ไม่พบช่อง" : "ยังไม่มี Section ในขั้นนี้"), h("p", { class: "c-muted" }, filter ? "ลองใช้คำค้นอื่น" : "เพิ่ม Section เพื่อจัดกลุ่มช่อง แล้วค่อยเพิ่มช่องข้างใน")), !locked && button({ text: "เพิ่ม Section", variant: "outline-primary", fullWidth: true, iconLeft: "plus", onClick: addSection }));
}

function sectionNode(section, sectionIndex) {
  const menu = entityMenu("Section", section, sectionIndex, currentStep().sections, sectionHasCore(section));
  return h("section", { class: `admin-tree-section${selected?.kind === "section" && selected.id === section.id ? " admin-tree-selected" : ""}` },
    h("button", { type: "button", class: "admin-tree-section__head", onClick: () => { selected = { kind: "section", id: section.id }; render(); } }, badge({ text: "Section", tone: "primary", size: "sm", dot: false }), h("strong", { title: section.title }, section.title), h("span", {}, `${sectionFields(section).length} ช่อง`), menu),
    section.description && h("p", { class: "admin-tree-description" }, section.description),
    (section.groups || []).map((group, groupIndex) => groupNode(section, group, groupIndex)),
    (section.fields || []).map((item) => fieldNode(section, null, item)),
    !locked && h("div", { class: "admin-tree-add-row" }, button({ text: "เพิ่มช่อง", variant: "link", iconLeft: "plus", onClick: () => addField(section) }), button({ text: "เพิ่ม Group", variant: "link", iconLeft: "plus", onClick: () => addGroup(section) })),
  );
}

function groupNode(section, group, groupIndex) {
  const menu = entityMenu("Group", group, groupIndex, section.groups, group.fields?.some((item) => item.core));
  return h("div", { class: `admin-tree-group${selected?.kind === "group" && selected.id === group.id ? " admin-tree-selected" : ""}` }, h("button", { type: "button", class: "admin-tree-group__head", onClick: () => { selected = { kind: "group", id: group.id }; render(); } }, badge({ text: "Group", tone: "secondary", size: "sm", dot: false }), h("strong", {}, group.title), h("span", {}, `${group.fields?.length || 0} ช่อง`), menu), (group.fields || []).map((item) => fieldNode(section, group, item)), !locked && button({ text: "เพิ่มช่องในแถวนี้", variant: "link", iconLeft: "plus", onClick: () => addField(section, group) }));
}

function entityMenu(kind, entity, index, list, core) {
  if (locked) return null;
  const trigger = button({ text: "", variant: "ghost", size: "sm", iconLeft: "more-horizontal", attrs: { "aria-label": `เมนู ${kind} ${entity.title}` } });
  const menu = dropdownMenu({ trigger, label: `เมนู ${kind}`, items: [
    { value: "settings", label: `ตั้งค่า ${kind}`, onSelect: () => { selected = { kind: kind.toLowerCase(), id: entity.id }; render(); } },
    ...(kind === "Section" ? [{ value: "add-field", label: "เพิ่มช่องใน Section นี้", onSelect: () => addField(entity) }, { value: "add-group", label: "เพิ่ม Group", onSelect: () => addGroup(entity) }] : [{ value: "add-field", label: "เพิ่มช่องใน Group นี้", onSelect: () => { const section = findSectionForGroup(entity.id); addField(section, entity); } }]),
    { value: "up", label: "ย้ายขึ้น", disabled: index === 0, onSelect: () => move(list, index, -1) },
    { value: "down", label: "ย้ายลง", disabled: index === list.length - 1, onSelect: () => move(list, index, 1) },
    { type: "divider" },
    { value: "delete", label: `ลบ ${kind}`, tone: "danger", disabled: core, description: core ? `${kind} นี้มีช่องหลักของระบบ ลบไม่ได้` : "", onSelect: () => confirmDelete(kind.toLowerCase(), entity) },
  ] });
  menu.el.addEventListener("click", (event) => event.stopPropagation());
  return menu.el;
}

function fieldNode(section, group, item) {
  const type = fieldType(item.type);
  if (search && !item.label.toLocaleLowerCase("th").includes(search.toLocaleLowerCase("th"))) return null;
  return h("button", { type: "button", class: `admin-tree-field${selected?.kind === "field" && selected.id === item.id ? " admin-tree-field--active" : ""}`, onClick: () => { selected = { kind: "field", id: item.id, sectionId: section.id, groupId: group?.id }; render(); } }, icon(FIELD_TYPE_ICONS[item.type] || "file", { size: "sm" }), h("span", { class: "admin-tree-field__copy" }, h("strong", {}, item.label), h("span", {}, type?.label || item.type)), item.required && badge({ text: "บังคับ", tone: "danger", size: "sm", dot: false }), item.core && icon("lock", { size: "sm" }), form.conditions?.some((condition) => condition.sourceFieldId === item.id || condition.targets?.includes(item.id)) && h("span", { class: "admin-tree-field__condition", title: "มีเงื่อนไข" }, icon("git-branch", { size: "sm" })));
}

function settingsPanel() {
  if (!selected) return card({ className: "admin-editor-settings admin-editor-empty", children: h("p", { class: "c-muted" }, "เลือกช่องทางซ้ายเพื่อตั้งค่า") });
  if (selected.kind === "new-field") {
    return typePicker({ onPick: (type) => createField(type), onCancel: () => { selected = null; render(); } });
  }
  const entity = findSelected();
  if (!entity) { selected = null; return settingsPanel(); }
  if (selected.kind === "section") return sectionSettings(entity);
  if (selected.kind === "group") return groupSettings(entity);
  return fieldSettings(entity);
}

function sectionSettings(section) {
  const core = sectionHasCore(section);
  return settingsCard(`ตั้งค่า Section · ${section.title}`, [
    inputSetting("ชื่อ Section", section, "title", true),
    inputSetting("คำอธิบาย (ถ้ามี)", section, "description"),
    core && alert({ type: "danger", text: "Section นี้มีช่องหลักของระบบ ลบ Section ไม่ได้ แต่ยังเพิ่มช่องหรือคำอธิบายได้" }),
  ], !core && (() => confirmDelete("section", section)), "ลบ Section");
}

function groupSettings(group) {
  const core = group.fields?.some((item) => item.core);
  return settingsCard(`ตั้งค่า Group · ${group.title}`, [inputSetting("ชื่อ Group", group, "title", true), core && alert({ type: "danger", text: "Group นี้มีช่องหลักของระบบ ลบ Group ไม่ได้" })], !core && (() => confirmDelete("group", group)), "ลบ Group");
}

function fieldSettings(item) {
  const definition = fieldType(item.type);
  const typeControl = (a) => createSelect({ ...a, value: item.type, options: typeSelectOptions(), searchable: true, disabled: item.core || locked, onChange: (value) => changeType(item, value) });
  const locations = form.steps.filter((step) => !step.fixed).flatMap((step) => (step.sections || []).flatMap((section) => [
    { value: `${section.id}|`, label: `ขั้นที่ ${form.steps.indexOf(step) + 1} › ${section.title}` },
    ...(section.groups || []).map((group) => ({ value: `${section.id}|${group.id}`, label: `ขั้นที่ ${form.steps.indexOf(step) + 1} › ${section.title} › ${group.title}` })),
  ]));
  const here = locateField(item.id);
  const locationControl = (a) => createSelect({ ...a, value: here ? `${here.section.id}|${here.group?.id || ""}` : "", options: locations, disabled: item.core || locked, onChange: (value) => moveField(item, value) });
  const requiredReason = item.core ? editorCopy.requiredCore : definition?.requiredLocked ? editorCopy.requiredLockedAcceptance : definition?.hasRequired === false ? editorCopy.requiredHeading : "";
  const required = createSwitch({ checked: item.required, disabled: locked || Boolean(requiredReason), disabledReason: requiredReason || undefined, label: editorCopy.required, description: requiredReason ? undefined : editorCopy.requiredHint, onChange: (value) => { item.required = value; markDirty(); refreshTree(); } });
  const specific = typeSettings(item, ctx);
  return settingsCard(`ตั้งค่าช่อง · ${item.label}`, [
    item.core && alert({ type: "primary", title: "ช่องหลักของระบบ", text: "ใช้ใน PDF ใบสมัคร · ลบ ย้าย และเปลี่ยนชนิดไม่ได้ แต่แก้ชื่อและข้อความช่วยได้" }),
    h("div", { class: "admin-settings-row" }, field({ label: editorCopy.fieldType, required: true, control: typeControl }).el, field({ label: editorCopy.location, required: true, control: locationControl }).el),
    inputSetting(editorCopy.fieldLabel, item, "label", true),
    textareaSetting(editorCopy.help, item, "help"),
    specific.length > 0 && h("section", { class: "admin-type-settings" }, h("strong", { class: "t-label" }, editorCopy.typeSettingsTitle), specific),
    required.el,
    fieldConditionsBlock(item, ctx),
    !item.core && customFieldNotice(),
  ], !item.core && (() => confirmDelete("field", item)), "ลบช่อง");
}

function locateField(fieldId) {
  for (const step of form.steps) for (const section of step.sections || []) {
    if ((section.fields || []).some((item) => item.id === fieldId)) return { step, section, group: null };
    const group = (section.groups || []).find((g) => (g.fields || []).some((item) => item.id === fieldId));
    if (group) return { step, section, group };
  }
  return null;
}

function moveField(item, value) {
  const [sectionId, groupId] = value.split("|");
  const from = locateField(item.id);
  const toSection = form.steps.flatMap((step) => step.sections || []).find((section) => section.id === sectionId);
  if (!from || !toSection) return;
  const toGroup = groupId ? toSection.groups?.find((group) => group.id === groupId) : null;
  const fromList = from.group ? from.group.fields : from.section.fields;
  const toList = toGroup ? (toGroup.fields ||= []) : (toSection.fields ||= []);
  if (fromList === toList) return;
  const index = fromList.indexOf(item);
  const before = brokenConditions(form).length;
  fromList.splice(index, 1); toList.push(item);
  if (brokenConditions(form).length > before) {
    toList.pop(); fromList.splice(index, 0, item);
    toast.show({ type: "error", message: editorCopy.moveBlocked });
    render();
    return;
  }
  activeStepId = form.steps.find((step) => (step.sections || []).includes(toSection))?.id || activeStepId;
  selected = { kind: "field", id: item.id };
  markDirty(); render();
}

async function changeType(item, type) {
  if (type === item.type) return;
  const next = createSchemaField(type, { id: item.id, label: item.label });
  const sourceConditions = (form.conditions || []).filter((condition) => condition.sourceFieldId === item.id);
  const nextValues = new Set(conditionValues(next, formOptions));
  const broken = sourceConditions.filter((condition) => !canBeConditionSource(next) || !nextValues.has(condition.value));
  if (broken.length) {
    const ok = await confirmAction({ title: editorCopy.changeTypeTitle, description: editorCopy.changeTypeBody(broken.length), confirmLabel: editorCopy.changeTypeConfirm, tone: "danger" });
    if (!ok) return render();
    form.conditions = form.conditions.filter((condition) => !broken.includes(condition));
  }
  Object.assign(item, { type: next.type, settings: next.settings, required: next.required });
  if (fieldType(type)?.hasRequired === false) item.required = false;
  markDirty(); render();
}

function goTo(targetId) {
  if (tab === "conditions") {
    location.href = `${ADMIN_ROUTES.formEdit(form.id)}&focus=${encodeURIComponent(targetId)}`;
    return;
  }
  for (const step of form.steps) for (const section of step.sections || []) {
    if (section.id === targetId) { activeStepId = step.id; selected = { kind: "section", id: section.id }; search = ""; render(); return; }
  }
  const found = locateField(targetId);
  if (found) { activeStepId = found.step.id; selected = { kind: "field", id: targetId }; search = ""; }
  render();
  editor.querySelector(".admin-tree-field--active")?.scrollIntoView({ block: "center" });
}

function settingsCard(title, children, onDelete, deleteLabel) {
  return card({ title, className: "admin-editor-settings", actions: onDelete && button({ text: deleteLabel, variant: "light", iconLeft: "trash", disabled: locked, onClick: onDelete }), children: children.filter(Boolean) });
}

function inputSetting(label, object, key, required = false) {
  return field({ label, required, control: (a) => createInput({ ...a, value: object[key] || "", disabled: locked, onInput: (value) => { object[key] = value; markDirty(); } }) }).el;
}
function textareaSetting(label, object, key) {
  return field({ label, control: (a) => createTextarea({ ...a, value: object[key] || "", disabled: locked, onInput: (value) => { object[key] = value; markDirty(); } }) }).el;
}

function addSection() {
  const section = { id: uniqueId("section"), title: "Section ใหม่", description: "", fields: [], groups: [] };
  currentStep().sections ||= []; currentStep().sections.push(section); selected = { kind: "section", id: section.id }; markDirty(); render();
}
function addGroup(section) {
  const group = { id: uniqueId("group"), title: "Group ใหม่", fields: [] };
  section.groups ||= []; section.groups.push(group); selected = { kind: "group", id: group.id }; markDirty(); render();
}
function addField(section, group = null) {
  if (locked) return;
  selected = { kind: "new-field", sectionId: section.id, groupId: group?.id };
  render();
  editor.querySelector(".admin-type-option")?.focus();
}
function createField(type) {
  const section = form.steps.flatMap((step) => step.sections || []).find((item) => item.id === selected.sectionId);
  const group = selected.groupId ? section?.groups?.find((item) => item.id === selected.groupId) : null;
  if (!section) return;
  const item = createSchemaField(type, { id: uniqueId("field"), label: fieldType(type)?.category === "preset" ? fieldType(type).label : "ช่องใหม่" });
  (group ? (group.fields ||= []) : (section.fields ||= [])).push(item);
  selected = { kind: "field", id: item.id };
  markDirty(); render();
  editor.querySelector(".admin-editor-settings input:not([disabled])")?.focus();
}

function sectionFields(section) { return [...(section.fields || []), ...(section.groups || []).flatMap((group) => group.fields || [])]; }
function sectionHasCore(section) { return sectionFields(section).some((item) => item.core); }
function findSectionForGroup(groupId) { return currentStep().sections?.find((section) => section.groups?.some((group) => group.id === groupId)); }
function findSelected() {
  const step = currentStep();
  if (selected.kind === "section") return step.sections?.find((section) => section.id === selected.id);
  if (selected.kind === "group") return step.sections?.flatMap((section) => section.groups || []).find((group) => group.id === selected.id);
  return schemaFields(form).find((item) => item.id === selected.id);
}

function confirmDelete(kind, entity) {
  const ids = new Set(removedIds(kind, entity));
  const related = (form.conditions || []).filter((condition) => ids.has(condition.sourceFieldId) || condition.targets?.some((target) => ids.has(target)));
  let dialog;
  const names = { step: "ขั้น", section: "Section", group: "Group", field: "ช่อง" };
  dialog = modal({ title: `ลบ${names[kind]} “${entity.title || entity.label}”`, role: "alertdialog", accent: true, body: h("div", {}, h("p", {}, related.length ? `มีเงื่อนไขเกี่ยวข้อง ${related.length} รายการ ระบบจะลบเงื่อนไขเหล่านั้นพร้อมกัน` : `ข้อมูลใน${names[kind]}นี้จะหายจากฟอร์มและกู้คืนไม่ได้`)), onClose: () => dialog.close(), footer: [button({ text: "ยกเลิก", variant: "secondary", onClick: () => dialog.close() }), button({ text: `ลบ${names[kind]}`, variant: "danger", onClick: () => { removeEntity(kind, entity); dialog.close(); } })] });
  dialog.open();
}

function removedIds(kind, entity) {
  if (kind === "field") return [entity.id];
  if (kind === "group") return (entity.fields || []).map((item) => item.id);
  if (kind === "section") return [entity.id, ...sectionFields(entity).map((item) => item.id)];
  return (entity.sections || []).flatMap((section) => [section.id, ...sectionFields(section).map((item) => item.id)]);
}

function removeEntity(kind, entity) {
  const gone = new Set(removedIds(kind, entity));
  form.conditions = (form.conditions || []).map((condition) => ({ ...condition, targets: (condition.targets || []).filter((target) => !gone.has(target)) })).filter((condition) => !gone.has(condition.sourceFieldId) && condition.targets.length);
  if (kind === "step") { form.steps = form.steps.filter((step) => step.id !== entity.id); activeStepId = form.steps.find((step) => !step.fixed)?.id; }
  else if (kind === "section") currentStep().sections = currentStep().sections.filter((section) => section.id !== entity.id);
  else if (kind === "group") { const section = findSectionForGroup(entity.id); section.groups = section.groups.filter((group) => group.id !== entity.id); }
  else {
    form.steps.forEach((step) => (step.sections || []).forEach((section) => { section.fields = (section.fields || []).filter((item) => item.id !== entity.id); (section.groups || []).forEach((group) => { group.fields = (group.fields || []).filter((item) => item.id !== entity.id); }); }));
    form.conditions = (form.conditions || []).filter((condition) => condition.sourceFieldId !== entity.id && !condition.targets?.includes(entity.id));
  }
  selected = null; markDirty(); render(); toast.show({ type: "success", message: `ลบ “${entity.title || entity.label}” แล้ว` });
}

async function save() {
  const result = validateFormSchema(form);
  if (!result.valid) return toast.show({ type: "error", message: result.errors[0] });
  updateButton(saveButton, { loading: true });
  try { form = await updateAdminForm(form.id, form); dirty = false; unsaved.hidden = true; document.title = `${form.name} · ${adminContent.brand}`; toast.show({ type: "success", message: "บันทึกฟอร์มแล้ว" }); }
  catch (error) { toast.show({ type: "error", message: errorMessage(error), actionLabel: "ลองอีกครั้ง", onAction: save }); }
  finally { updateButton(saveButton, { loading: false }); }
}

function confirmPublish() {
  const empty = form.steps.filter((step) => !step.fixed).some((step) => !step.sections?.length || step.sections.some((section) => !sectionFields(section).length));
  if (empty) return toast.show({ type: "error", message: "เผยแพร่ไม่ได้ เพราะมีขั้นหรือ Section ว่าง" });
  let dialog;
  dialog = modal({ title: `เผยแพร่${form.name}`, role: "alertdialog", body: h("p", {}, "ฟอร์มจะใช้เป็นฉบับเผยแพร่ ผู้ปกครองจะเห็นเมื่อเลือกรอบรับสมัครที่ใช้ฟอร์มนี้"), onClose: () => dialog.close(), footer: [button({ text: "กลับไปแก้", variant: "secondary", onClick: () => dialog.close() }), button({ text: "เผยแพร่", onClick: async () => { await publishAdminForm(form.id); dirty = false; toast.flash({ type: "success", message: `เผยแพร่${form.name}แล้ว` }); location.href = ADMIN_ROUTES.rounds; } })] });
  dialog.open();
}

function confirmLeave(href) {
  let dialog;
  dialog = modal({ title: "ยังไม่ได้บันทึกการแก้ไข", role: "alertdialog", body: h("p", {}, "หากออกจากหน้านี้โดยไม่บันทึก ข้อมูลการแก้ไขจะหายไป"), onClose: () => dialog.close(), footer: [button({ text: "อยู่หน้านี้ต่อ", variant: "link", onClick: () => dialog.close() }), button({ text: "ออกโดยไม่บันทึก", variant: "secondary", onClick: () => { dirty = false; location.href = href; } }), button({ text: "บันทึกแล้วออก", onClick: async () => { await save(); if (!dirty) location.href = href; } })] });
  dialog.open();
}

document.addEventListener("click", (event) => {
  const link = event.target.closest("a[href]");
  if (!dirty || !link || link.target === "_blank" || link.href === location.href) return;
  event.preventDefault(); confirmLeave(link.href);
});
window.addEventListener("beforeunload", (event) => { if (dirty) { event.preventDefault(); event.returnValue = ""; } });
