import { errorMessage, getAdminForm, getFormOptions, publishAdminForm, updateAdminForm } from "../../api/index.js";
import { brokenConditions } from "../../form-engine/conditions.js";
import { FIELD_TYPE_ICONS, canBeConditionSource, conditionValues, createSchemaField, fieldType, isGroup, schemaFields, sectionFields, sectionItems, validateFormSchema } from "../../form-engine/schema.js";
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
import { conditionsTab, fieldConditionsBlock } from "../../admin/form-editor/conditions-ui.js";
import { dragHandle, draggable, dropTarget } from "../../admin/form-editor/sortable.js";
import { customFieldNotice, typePicker, typeSelectOptions, typeSettings } from "../../admin/form-editor/field-settings.js";
import { confirmAction } from "../../../components/ui/confirm-modal/confirm-modal.js";

const id = new URLSearchParams(location.search).get("id");
const params = new URLSearchParams(location.search);
// แท็บ "ขั้นตอนและช่อง" / "เงื่อนไข" สลับในหน้าเดียว (งานที่ยังไม่บันทึกไม่หาย) · URL เปลี่ยนตามด้วย replaceState
let tab = params.get("tab") === "conditions" ? "conditions" : "structure";
const editorCopy = adminContent.formEditor;
const crumbs = (label) => [{ label: "หน้าแรก", href: ADMIN_ROUTES.dashboard }, { label: "ระบบรับสมัคร" }, { label: "ฟอร์มสมัคร", href: ADMIN_ROUTES.forms }, { label }];

document.title = `${editorCopy.loadingTitle} · ${adminContent.brand}`;
// โครงหน้าและปุ่มวาดทันที (ปุ่มปิดไว้จนโหลดฟอร์มเสร็จ) · พื้นที่ตัวแก้เป็น skeleton ระหว่างโหลด
const saveButton = button({ text: "บันทึก", variant: "success", disabled: true, onClick: save });
const publishButton = button({ text: "เผยแพร่ฟอร์ม", iconLeft: "send", disabled: true, onClick: confirmPublish });
// หัวหน้ามีปุ่มชุดเดียวกันทุกแท็บ · ปุ่ม "เพิ่มเงื่อนไข" อยู่ในเนื้อหาแท็บเงื่อนไข
const main = await mountProtectedAdminLayout({
  active: "forms",
  title: editorCopy.loadingTitle,
  breadcrumb: crumbs(editorCopy.loadingTitle),
  actions: [button({ text: "ดูตัวอย่างฟอร์ม", variant: "light", iconLeft: "eye", href: ADMIN_ROUTES.formPreview(id) }), saveButton, publishButton],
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
// Section / Group ที่พับไว้ (เฉพาะหน้านี้ ไม่บันทึกลงฟอร์ม)
const collapsed = new Set();
const ctx = {
  get form() { return form; },
  locked,
  formOptions,
  markDirty: () => markDirty(),
  render: () => render(),
  notify: (message, type = "success") => toast.show({ type, message }),
  goTo: (targetId) => goTo(targetId),
};
[saveButton, publishButton].forEach((item) => { item.disabled = locked; });
document.title = `${form.name} · ${adminContent.brand}`;
let headerText = "";
updateHeader();
main.replaceChildren();

/** คำอธิบายใต้ชื่อฟอร์ม · คำนวณใหม่ทุกครั้งที่วาด (จำนวนเงื่อนไข เวลาบันทึก แท็บ) วาดหัวใหม่เฉพาะเมื่อข้อความเปลี่ยน */
function updateHeader() {
  const status = form.status === "draft" ? "ฉบับร่าง" : form.status === "published" ? "เผยแพร่แล้ว" : "ล็อกแล้ว";
  const parts = [
    status,
    form.year && `ใช้ในรอบปีการศึกษา ${form.year}`,
    tab === "conditions" && adminContent.conditions.metaCount(form.conditions?.length || 0),
    `บันทึกล่าสุด ${new Date(form.updatedAt).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })}`,
  ];
  const text = parts.filter(Boolean).join(" · ");
  // "มีการแก้ไขที่ยังไม่บันทึก" ต่อท้ายบรรทัดสถานะใต้ชื่อฟอร์ม (สีส้ม)
  const key = `${text}|${dirty}`;
  if (key === headerText) return;
  headerText = key;
  const description = [text, dirty && " · ", dirty && h("span", { class: "admin-dev-unsaved" }, adminContent.formEditor.unsaved)];
  setAdminHeader(main, { title: form.name, description, breadcrumb: crumbs(form.name) });
}

function switchTab(next) {
  if (next === tab) return;
  tab = next;
  const url = new URL(location.href);
  if (tab === "conditions") url.searchParams.set("tab", "conditions");
  else url.searchParams.delete("tab");
  url.searchParams.delete("focus");
  history.replaceState(null, "", url);
  render();
}

const editor = h("div", { class: "admin-form-editor" });
if (main) {
  if (locked) main.append(alert({ type: "primary", title: "ฟอร์มนี้ถูกล็อก", text: "ฟอร์มมีผู้สมัครแล้ว จึงเปิดดูได้อย่างเดียว หากต้องการแก้ให้คัดลอกเป็นฟอร์มใหม่" }));
  main.append(editor);
  if (params.get("focus") && tab === "structure") goTo(params.get("focus"));
  else render();
}

function markDirty() {
  if (locked) return;
  dirty = true;
  updateHeader();
  document.title = `• ${form.name} · ${adminContent.brand}`;
}

function currentStep() { return form.steps.find((step) => step.id === activeStepId); }
function uniqueId(prefix) { return `${prefix}-${crypto.randomUUID?.() ?? Date.now()}`; }

function render() {
  updateHeader();
  const stepScroll = editor.querySelector(".admin-step-strip__tabs")?.scrollLeft ?? 0;
  const tabBar = tabs({
    label: "ส่วนของตัวแก้ฟอร์ม", active: tab, onChange: switchTab,
    items: [
      { value: "structure", label: "ขั้นตอนและช่อง" },
      { value: "conditions", label: "เงื่อนไข" },
    ],
  });
  replace(editor, tabBar.el, tab === "conditions" ? conditionsTab(ctx) : h("div", { class: "admin-editor-workspace" }, stepStrip(), h("p", { class: "admin-editor-hint" }, "ลากแท็บเพื่อสลับลำดับ · กดปุ่มจุดสามจุดบนแท็บเพื่อเปลี่ยนชื่อ ย้าย หรือลบ"), h("div", { class: "admin-editor-columns" }, structurePanel(), settingsPanel())));
  keepActiveStepVisible(stepScroll);
  if (renamingStepId) editor.querySelector(`[data-rename-step="${renamingStepId}"]`)?.focus();
}

/** แถบแท็บขั้นถูกสร้างใหม่ทุกครั้งที่ render: คงตำแหน่งเลื่อนเดิม แล้วเลื่อนแท็บที่เลือกอยู่ (รวมขั้นที่เพิ่งเพิ่ม) เข้ามาในแถบ · เลื่อนเฉพาะแนวนอนของแถบ ไม่เลื่อนหน้า */
function keepActiveStepVisible(previousScroll) {
  const box = editor.querySelector(".admin-step-strip__tabs");
  if (!box) return;
  box.scrollLeft = previousScroll;
  const tab = box.querySelector(".admin-step-tab--active");
  if (!tab) return;
  const boxRect = box.getBoundingClientRect();
  const tabRect = tab.getBoundingClientRect();
  if (tabRect.left < boxRect.left) box.scrollLeft -= boxRect.left - tabRect.left;
  else if (tabRect.right > boxRect.right) box.scrollLeft += tabRect.right - boxRect.right;
}

/** วาดใหม่เฉพาะโครงช่องฝั่งซ้าย (ป้ายบังคับ ฯลฯ) · แผงตั้งค่าที่กำลังแก้อยู่ไม่ถูกสร้างใหม่ ปุ่มและ animation จึงไม่กระตุก */
function refreshTree() {
  const tree = editor.querySelector(".admin-editor-columns > :first-child");
  if (tree) tree.replaceWith(structurePanel());
  else render();
}

function stepStrip() {
  // แท็บขั้นเลื่อนในกล่องของตัวเอง · ปุ่มเพิ่มขั้นและป้ายขั้นคงที่อยู่นอกกล่อง จึงไม่ตกขอบเมื่อมีหลายขั้น
  const tabsBox = h("div", { class: "admin-step-strip__tabs", role: "tablist", "aria-label": "ขั้นของฟอร์ม" });
  // แถวหลัก = แท็บ (เลื่อนแนวนอนได้) + ปุ่มเพิ่มขั้นตอน ติดกันเสมอ · แท็บเต็มแถวแล้วปุ่มค้างอยู่ขวาสุด ไม่ขึ้นบรรทัดใหม่
  const mainRow = h("div", { class: "admin-step-strip__row" }, tabsBox);
  const strip = h("div", { class: "admin-step-strip" }, mainRow);
  form.steps.forEach((step, index) => {
    // ขั้นคงที่ (ชำระเงิน · มอบตัว) แก้ไม่ได้ จึงไม่แสดงเป็นแท็บ · บอกไว้ในป้ายขั้นคงที่ด้านขวาแทน
    if (step.fixed) return;
    const active = step.id === activeStepId;
    let nameControl;
    if (renamingStepId === step.id && !step.fixed) {
      const original = step.title;
      nameControl = h("input", { value: step.title, class: "admin-step-rename control focus-ring", dataset: { renameStep: step.id }, onKeydown: (event) => {
        if (event.key === "Enter") { event.preventDefault(); step.title = event.target.value.trim() || original; renamingStepId = null; markDirty(); render(); }
        if (event.key === "Escape") { renamingStepId = null; render(); }
      }, onBlur: () => { step.title = nameControl.value.trim() || original; renamingStepId = null; markDirty(); render(); } });
    } else {
      nameControl = h("button", { type: "button", role: "tab", "aria-selected": active ? "true" : "false", title: step.title, class: "admin-step-tab__select", onClick: () => { activeStepId = step.id; selected = null; render(); } }, h("span", { class: "admin-step-tab__number" }, index + 1), h("span", { class: "admin-step-tab__name" }, step.title));
    }
    const more = !locked && !step.fixed ? stepMenu(step, index) : null;
    // ลากแท็บสลับลำดับได้เฉพาะขั้นที่ไม่คงที่ (ชำระเงิน/มอบตัวอยู่ท้ายเสมอ)
    const movable = !locked && !step.fixed && renamingStepId !== step.id;
    const handle = movable && dragHandle("ลากเพื่อสลับลำดับขั้น");
    const tabEl = h("div", { class: `admin-step-tab${active ? " admin-step-tab--active" : ""}` }, handle, nameControl, more);
    if (movable) {
      draggable(tabEl, handle, { kind: "step", id: step.id });
      dropTarget(tabEl, { mode: "beside", accepts: (payload) => payload.kind === "step" && payload.id !== step.id, onDrop: (payload, where) => moveStepTo(payload.id, where === "after" ? index + 1 : index) });
    }
    tabsBox.append(tabEl);
  });
  if (!locked) mainRow.append(button({ text: "เพิ่มขั้นตอน", variant: "outline-primary", size: "sm", iconLeft: "plus", onClick: addStep }));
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

/** ลากแท็บขั้นไปวางที่ตำแหน่ง toIndex (ก่อนถอดออก) · ไม่ข้ามขั้นคงที่ · เงื่อนไขผิดลำดับ = ย้อนกลับ */
function moveStepTo(id, toIndex) {
  const from = form.steps.findIndex((step) => step.id === id);
  const firstFixed = form.steps.findIndex((step) => step.fixed);
  const lastFree = (firstFixed < 0 ? form.steps.length : firstFixed) - 1;
  const index = Math.min(from < toIndex ? toIndex - 1 : toIndex, lastFree);
  if (from < 0 || index === from) return;
  const before = brokenConditions(form).length;
  const [step] = form.steps.splice(from, 1);
  form.steps.splice(index, 0, step);
  if (brokenConditions(form).length > before) {
    form.steps.splice(index, 1);
    form.steps.splice(from, 0, step);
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
  toast.show({ type: "success", message: editorCopy.stepAdded(form.steps.indexOf(step) + 1) });
}

function structurePanel() {
  const step = currentStep();
  const filter = search.trim().toLocaleLowerCase("th");
  const searchInput = createInput({ value: search, placeholder: "ค้นหาช่องในขั้นนี้", iconLeft: "search", ariaLabel: "ค้นหาช่องในขั้นนี้", onInput: (value) => { search = value; render(); } });
  const all = step.sections || [];
  const sections = all.filter((section) => !filter || section.title.toLocaleLowerCase("th").includes(filter) || sectionFields(section).some((item) => item.label.toLocaleLowerCase("th").includes(filter)));
  // การ์ดโครงฟอร์ม (Figma N01 · Card โครงสร้างฟอร์ม): หัวการ์ด · แถบค้นหา · รายการ Section
  return h("aside", { class: "admin-editor-tree" },
    h("header", { class: "admin-editor-tree__head" }, h("strong", {}, `ขั้นที่ ${form.steps.indexOf(step) + 1} · ${step.title}`), h("span", { class: "c-muted" }, `${schemaFields({ steps: [step] }).length} ช่อง · ${all.length} Section`)),
    h("div", { class: "admin-editor-tree__search" }, searchInput.el),
    h("div", { class: "admin-editor-tree__body" },
      sections.length ? sections.map((section) => sectionNode(section, all)) : h("div", { class: "admin-editor-empty-state" }, h("strong", {}, filter ? "ไม่พบช่อง" : "ยังไม่มี Section ในขั้นนี้"), h("p", { class: "c-muted" }, filter ? "ลองใช้คำค้นอื่น" : "เพิ่ม Section เพื่อจัดกลุ่มช่อง แล้วค่อยเพิ่มช่องข้างใน")),
      !locked && button({ text: "เพิ่ม Section", variant: "outline-primary", fullWidth: true, iconLeft: "plus", onClick: addSection }),
    ),
  );
}

/** ปุ่มเพิ่มในโครงฟอร์ม: กรอบเส้นประ (Figma "Add field") */
function addButton(text, onClick) {
  return button({ text, variant: "link", iconLeft: "plus", className: "admin-tree-add", onClick });
}

/** ปุ่มพับ/กาง Section หรือ Group · ตอนค้นหาแสดงทุกอย่าง จึงไม่มีปุ่มนี้ */
function collapseToggle(id, title) {
  if (search) return null;
  const open = !collapsed.has(id);
  return h("button", {
    type: "button",
    class: "admin-tree-toggle focus-ring",
    "aria-expanded": String(open),
    "aria-label": `${open ? "พับ" : "กาง"} ${title}`,
    onClick: () => { if (open) collapsed.add(id); else collapsed.delete(id); refreshTree(); },
  }, icon(open ? "chevron-down" : "chevron-right", { size: "sm" }));
}

function isOpen(id) { return Boolean(search) || !collapsed.has(id); }

/*
 * แถวในโครงฟอร์ม: <div แถว> [ที่จับลาก] <button เลือก> [ปุ่ม ⋯] — ปุ่มเลือกกับปุ่ม ⋯ เป็นพี่น้องกัน (ไม่ซ้อนปุ่ม)
 * ลำดับใน Section มาจาก section.items รายการเดียว (ช่องและ Group ปนกันได้) ตรงกับที่ผู้ปกครองเห็น
 * ลาก: Section สลับกับ Section · ช่อง/Group สลับในรายการของ Section · ช่องย้ายเข้า/ออก Group ได้ (Group ซ้อน Group ไม่ได้)
 * ช่องหลักของระบบเรียงลำดับในรายการเดิมได้ แต่ย้ายไป Section/Group อื่นไม่ได้
 */
function treeRow({ className, payload, selectLabel, onSelect, toggle, content, menu }) {
  const handle = !locked && dragHandle("ลากเพื่อเรียงลำดับ");
  const row = h("div", { class: className }, handle, toggle, h("button", { type: "button", class: "admin-tree-row__select", "aria-label": selectLabel, onClick: onSelect }, content), menu);
  return { row, handle, payload };
}

/** ที่วางของรายการหนึ่ง (Section ในขั้น · items ใน Section · ช่องใน Group) ตามตำแหน่ง index */
function listDrop(el, list, index, accepts, mode = "between") {
  if (locked) return;
  dropTarget(el, {
    mode,
    accepts: (payload) => payload.id !== el.dataset.nodeId && accepts(payload) && (!payload.core || payload.list === list),
    onDrop: (payload, where) => relocate(payload.id, list, where === "after" || where === "inside" ? (mode === "inside" ? list.length : index + 1) : index),
  });
}

function isItemPayload(payload) { return payload.kind === "field" || payload.kind === "group"; }

function sectionNode(section, sections) {
  const index = sections.indexOf(section);
  const items = (section.items ||= []);
  const { row, handle } = treeRow({
    className: "admin-tree-section__head",
    selectLabel: `ตั้งค่า Section ${section.title}`,
    onSelect: () => { selected = { kind: "section", id: section.id }; render(); },
    toggle: collapseToggle(section.id, `Section ${section.title}`),
    content: [badge({ text: "Section", tone: "primary", size: "sm", dot: false }), h("strong", { title: section.title }, section.title), h("span", { class: "admin-tree-count" }, `${sectionFields(section).length} ช่อง`)],
    menu: entityMenu("Section", section, index, sections, sectionHasCore(section)),
  });
  const open = isOpen(section.id);
  const addRow = !locked && open && h("div", { class: "admin-tree-add-row" }, addButton("เพิ่มช่อง", () => addField(section)), addButton("เพิ่ม Group", () => addGroup(section)));
  const node = h("section", { class: `admin-tree-section${selected?.kind === "section" && selected.id === section.id ? " admin-tree-selected" : ""}`, dataset: { nodeId: section.id } },
    row,
    open && section.description && h("p", { class: "admin-tree-description" }, section.description),
    open && items.map((entry, itemIndex) => (isGroup(entry) ? groupNode(section, entry, itemIndex) : fieldNode(section, null, entry, itemIndex))),
    addRow,
  );
  if (!locked) {
    draggable(node, handle, { kind: "section", id: section.id, list: sections });
    listDrop(node, sections, index, (payload) => payload.kind === "section");
    // วางท้าย Section (รวม Section ว่าง)
    if (addRow) listDrop(addRow, items, items.length, isItemPayload, "inside");
  }
  return node;
}

function groupNode(section, group, itemIndex) {
  const fields = (group.fields ||= []);
  const core = fields.some((item) => item.core);
  const { row, handle } = treeRow({
    className: "admin-tree-group__head",
    selectLabel: `ตั้งค่า Group ${group.title}`,
    onSelect: () => { selected = { kind: "group", id: group.id }; render(); },
    toggle: collapseToggle(group.id, `Group ${group.title}`),
    content: [badge({ text: "Group", tone: "secondary", size: "sm", dot: false }), h("strong", { title: group.title }, group.title), h("span", { class: "admin-tree-count" }, `${fields.length} ช่อง`)],
    menu: entityMenu("Group", group, itemIndex, section.items, core),
  });
  const open = isOpen(group.id);
  const addInGroup = !locked && open && addButton("เพิ่มช่องในแถวนี้", () => addField(section, group));
  const node = h("div", { class: `admin-tree-group${selected?.kind === "group" && selected.id === group.id ? " admin-tree-selected" : ""}`, dataset: { nodeId: group.id } },
    row,
    open && h("p", { class: "admin-tree-description" }, editorCopy.groupHint),
    open && fields.map((item, fieldIndex) => fieldNode(section, group, item, fieldIndex)),
    addInGroup,
  );
  if (!locked) {
    draggable(node, handle, { kind: "group", id: group.id, list: section.items, core });
    listDrop(node, section.items, itemIndex, isItemPayload);
    // วางท้าย Group (รวม Group ว่าง) · รับเฉพาะช่อง
    if (addInGroup) listDrop(addInGroup, fields, fields.length, (payload) => payload.kind === "field", "inside");
  }
  return node;
}

function entityMenu(kind, entity, index, list, core) {
  if (locked) return null;
  const trigger = button({ text: "", variant: "ghost", size: "sm", iconLeft: "more-horizontal", attrs: { "aria-label": `เมนู ${kind} ${entity.title || entity.label}` } });
  const extra = kind === "Section"
    ? [{ value: "add-field", label: "เพิ่มช่องใน Section นี้", onSelect: () => addField(entity) }, { value: "add-group", label: "เพิ่ม Group", onSelect: () => addGroup(entity) }]
    : kind === "Group"
      ? [{ value: "add-field", label: "เพิ่มช่องใน Group นี้", onSelect: () => addField(findSectionForGroup(entity.id), entity) }]
      : [];
  return dropdownMenu({ trigger, label: `เมนู ${kind}`, items: [
    { value: "settings", label: `ตั้งค่า ${kind}`, onSelect: () => { selected = { kind: kind.toLowerCase(), id: entity.id }; render(); } },
    ...extra,
    { value: "up", label: "ย้ายขึ้น", disabled: index === 0, onSelect: () => relocate(entity.id, list, index - 1) },
    { value: "down", label: "ย้ายลง", disabled: index === list.length - 1, onSelect: () => relocate(entity.id, list, index + 2) },
    { type: "divider" },
    { value: "delete", label: `ลบ ${kind}`, tone: "danger", disabled: core, description: core ? `${kind} นี้มีช่องหลักของระบบ ลบไม่ได้` : "", onSelect: () => confirmDelete(kind.toLowerCase(), entity) },
  ] }).el;
}

function fieldNode(section, group, item, index) {
  const type = fieldType(item.type);
  if (search && !item.label.toLocaleLowerCase("th").includes(search.toLocaleLowerCase("th"))) return null;
  const list = group ? group.fields : section.items;
  const hasCondition = form.conditions?.some((condition) => condition.sourceFieldId === item.id || condition.targets?.includes(item.id));
  const { row, handle } = treeRow({
    className: `admin-tree-field${selected?.kind === "field" && selected.id === item.id ? " admin-tree-field--active" : ""}`,
    selectLabel: `ตั้งค่าช่อง ${item.label}`,
    onSelect: () => { selected = { kind: "field", id: item.id }; render(); },
    content: [
      icon(FIELD_TYPE_ICONS[item.type] || "file"),
      h("span", { class: "admin-tree-field__copy" }, h("strong", {}, item.label), h("span", {}, type?.label || item.type)),
      item.required && badge({ text: "บังคับ", tone: "danger", size: "sm", dot: false }),
      item.core && icon("lock", { size: "sm" }),
      hasCondition && h("span", { class: "admin-tree-field__condition", title: "มีเงื่อนไข" }, icon("git-branch", { size: "sm" })),
    ],
  });
  row.dataset.nodeId = item.id;
  if (!locked) {
    draggable(row, handle, { kind: "field", id: item.id, list, core: item.core });
    // ช่องใน Group รับเฉพาะช่อง · ช่องระดับ Section รับทั้งช่องและ Group
    listDrop(row, list, index, group ? (payload) => payload.kind === "field" : isItemPayload);
  }
  return row;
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
    inputSetting("ชื่อ Section", section, "title", true, "ตั้งค่า Section"),
    inputSetting("คำอธิบาย (ถ้ามี)", section, "description"),
    core && alert({ type: "danger", text: "Section นี้มีช่องหลักของระบบ ลบ Section ไม่ได้ แต่ยังเพิ่มช่องหรือคำอธิบายได้" }),
  ], !core && (() => confirmDelete("section", section)), "ลบ Section");
}

function groupSettings(group) {
  const core = group.fields?.some((item) => item.core);
  return settingsCard(`ตั้งค่า Group · ${group.title}`, [inputSetting("ชื่อ Group", group, "title", true, "ตั้งค่า Group"), core && alert({ type: "danger", text: "Group นี้มีช่องหลักของระบบ ลบ Group ไม่ได้" })], !core && (() => confirmDelete("group", group)), "ลบ Group");
}

function fieldSettings(item) {
  const definition = fieldType(item.type);
  const typeControl = (a) => createSelect({ ...a, value: item.type, options: typeSelectOptions(), searchable: true, disabled: item.core || locked, onChange: (value) => changeType(item, value) });
  const locations = form.steps.filter((step) => !step.fixed).flatMap((step) => (step.sections || []).flatMap((section) => [
    { value: `${section.id}|`, label: `ขั้นที่ ${form.steps.indexOf(step) + 1} › ${section.title}` },
    ...sectionItems(section).filter(isGroup).map((group) => ({ value: `${section.id}|${group.id}`, label: `ขั้นที่ ${form.steps.indexOf(step) + 1} › ${section.title} › ${group.title}` })),
  ]));
  const here = locateField(item.id);
  const locationControl = (a) => createSelect({ ...a, value: here ? `${here.section.id}|${here.group?.id || ""}` : "", options: locations, disabled: item.core || locked, onChange: (value) => moveField(item, value) });
  const requiredReason = item.core ? editorCopy.requiredCore : definition?.requiredLocked ? editorCopy.requiredLockedAcceptance : definition?.hasRequired === false ? editorCopy.requiredHeading : "";
  const required = createSwitch({ checked: item.required, disabled: locked || Boolean(requiredReason), disabledReason: requiredReason || undefined, label: editorCopy.required, description: requiredReason ? undefined : editorCopy.requiredHint, onChange: (value) => { item.required = value; markDirty(); refreshTree(); } });
  const specific = typeSettings(item, ctx);
  return settingsCard(`ตั้งค่าช่อง · ${item.label}`, [
    item.core && alert({ type: "primary", title: "ช่องหลักของระบบ", text: "ใช้ใน PDF ใบสมัคร · ลบ ย้าย และเปลี่ยนชนิดไม่ได้ แต่แก้ชื่อและข้อความช่วยได้" }),
    h("div", { class: "admin-settings-row" }, field({ label: editorCopy.fieldType, required: true, control: typeControl }).el, field({ label: editorCopy.location, required: true, control: locationControl }).el),
    inputSetting(editorCopy.fieldLabel, item, "label", true, "ตั้งค่าช่อง"),
    textareaSetting(editorCopy.help, item, "help"),
    specific.length > 0 && h("section", { class: "admin-type-settings" }, h("strong", { class: "t-label" }, editorCopy.typeSettingsTitle), specific),
    required.el,
    fieldConditionsBlock(item, ctx),
    !item.core && customFieldNotice(),
  ], !item.core && (() => confirmDelete("field", item)), "ลบช่อง");
}

/**
 * หาที่อยู่ของ Section / ช่อง / Group จาก id
 * → { list, index, step, section?, group? } · list = รายการที่มันอยู่ (step.sections · section.items · group.fields)
 */
function containerOf(id) {
  for (const step of form.steps) {
    const sections = step.sections || [];
    const sectionIndex = sections.findIndex((section) => section.id === id);
    if (sectionIndex >= 0) return { list: sections, index: sectionIndex, step };
    for (const section of sections) {
      const items = (section.items ||= []);
      const itemIndex = items.findIndex((item) => item.id === id);
      if (itemIndex >= 0) return { list: items, index: itemIndex, step, section, group: null };
      for (const group of items.filter(isGroup)) {
        const fields = (group.fields ||= []);
        const fieldIndex = fields.findIndex((item) => item.id === id);
        if (fieldIndex >= 0) return { list: fields, index: fieldIndex, step, section, group };
      }
    }
  }
  return null;
}

function locateField(fieldId) {
  const found = containerOf(fieldId);
  return found?.section ? found : null;
}

/**
 * ย้าย Section / ช่อง / Group ไปที่ list ตำแหน่ง toIndex (ตำแหน่งก่อนถอดออก เหมือนวางก่อนแถวที่ toIndex)
 * ถ้าทำให้เงื่อนไขผิดลำดับ (เป้าหมายอยู่ก่อนช่องตัดสิน) จะย้อนกลับและแจ้งเตือน
 */
function relocate(id, toList, toIndex) {
  const from = containerOf(id);
  if (!from) return;
  const before = brokenConditions(form).length;
  const [entry] = from.list.splice(from.index, 1);
  let index = from.list === toList && from.index < toIndex ? toIndex - 1 : toIndex;
  index = Math.max(0, Math.min(index, toList.length));
  toList.splice(index, 0, entry);
  if (from.list === toList && index === from.index) return;
  if (brokenConditions(form).length > before) {
    toList.splice(index, 1);
    from.list.splice(from.index, 0, entry);
    toast.show({ type: "error", message: editorCopy.moveBlocked });
    render();
    return;
  }
  markDirty(); render();
}

function moveField(item, value) {
  const [sectionId, groupId] = value.split("|");
  const from = locateField(item.id);
  const toSection = form.steps.flatMap((step) => step.sections || []).find((section) => section.id === sectionId);
  if (!from || !toSection) return;
  const toGroup = groupId ? sectionItems(toSection).find((entry) => isGroup(entry) && entry.id === groupId) : null;
  const toList = toGroup ? (toGroup.fields ||= []) : (toSection.items ||= []);
  if (from.list === toList) return;
  relocate(item.id, toList, toList.length);
  activeStepId = form.steps.find((step) => (step.sections || []).includes(toSection))?.id || activeStepId;
  selected = { kind: "field", id: item.id };
  render();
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
    tab = "structure";
    const url = new URL(location.href);
    url.searchParams.delete("tab");
    history.replaceState(null, "", url);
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

/** titlePrefix = ช่องนี้คือชื่อของสิ่งที่เลือกอยู่: พิมพ์แล้วรายการซ้ายและหัวแผงเปลี่ยนตามทันที (วาดเฉพาะรายการซ้าย ช่องที่กำลังพิมพ์จึงไม่หลุด focus) */
function inputSetting(label, object, key, required = false, titlePrefix) {
  return field({ label, required, control: (a) => createInput({ ...a, value: object[key] || "", disabled: locked, onInput: (value) => {
    object[key] = value;
    markDirty();
    if (!titlePrefix) return;
    refreshTree();
    const title = editor.querySelector(".admin-editor-settings .card__title");
    if (title) title.textContent = `${titlePrefix} · ${value}`;
  } }) }).el;
}
function textareaSetting(label, object, key) {
  return field({ label, control: (a) => createTextarea({ ...a, value: object[key] || "", disabled: locked, onInput: (value) => { object[key] = value; markDirty(); } }) }).el;
}

function addSection() {
  const section = { id: uniqueId("section"), title: "Section ใหม่", description: "", items: [] };
  currentStep().sections ||= []; currentStep().sections.push(section); selected = { kind: "section", id: section.id }; markDirty(); render();
}
function addGroup(section) {
  const group = { kind: "group", id: uniqueId("group"), title: "Group ใหม่", fields: [] };
  (section.items ||= []).push(group); selected = { kind: "group", id: group.id }; markDirty(); render();
}
function addField(section, group = null) {
  if (locked) return;
  selected = { kind: "new-field", sectionId: section.id, groupId: group?.id };
  render();
  editor.querySelector(".admin-type-option")?.focus();
}
function createField(type) {
  const section = form.steps.flatMap((step) => step.sections || []).find((item) => item.id === selected.sectionId);
  const group = selected.groupId ? sectionItems(section || {}).find((entry) => isGroup(entry) && entry.id === selected.groupId) : null;
  if (!section) return;
  const item = createSchemaField(type, { id: uniqueId("field"), label: fieldType(type)?.category === "preset" ? fieldType(type).label : "ช่องใหม่" });
  (group ? (group.fields ||= []) : (section.items ||= [])).push(item);
  selected = { kind: "field", id: item.id };
  markDirty(); render();
  editor.querySelector(".admin-editor-settings input:not([disabled])")?.focus();
}

function sectionHasCore(section) { return sectionFields(section).some((item) => item.core); }
function findSectionForGroup(groupId) { return containerOf(groupId)?.section; }
function findSelected() {
  const step = currentStep();
  if (selected.kind === "section") return step.sections?.find((section) => section.id === selected.id);
  if (selected.kind === "group") return step.sections?.flatMap((section) => sectionItems(section).filter(isGroup)).find((group) => group.id === selected.id);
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
  else {
    // Group และช่อง: ถอดออกจากรายการที่มันอยู่ (section.items หรือ group.fields)
    const found = containerOf(entity.id);
    if (found) found.list.splice(found.index, 1);
    if (kind === "field") form.conditions = (form.conditions || []).filter((condition) => condition.sourceFieldId !== entity.id && !condition.targets?.includes(entity.id));
  }
  selected = null; markDirty(); render(); toast.show({ type: "success", message: `ลบ “${entity.title || entity.label}” แล้ว` });
}

async function save() {
  const result = validateFormSchema(form);
  if (!result.valid) return toast.show({ type: "error", message: result.errors[0] });
  updateButton(saveButton, { loading: true });
  try { form = await updateAdminForm(form.id, form); dirty = false; document.title = `${form.name} · ${adminContent.brand}`; updateHeader(); toast.show({ type: "success", message: "บันทึกฟอร์มแล้ว" }); }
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
