import { h } from "../../lib/dom.js";
import { seedCmsData } from "../../api/index.js";
import { alert } from "../../../components/ui/alert/alert.js";
import { badge } from "../../../components/ui/badge/badge.js";
import { chip, chipToggle } from "../../../components/ui/chip/chip.js";
import { button } from "../../../components/ui/button/button.js";
import { card } from "../../../components/ui/card/card.js";
import { createCheckbox } from "../../../components/ui/checkbox/checkbox.js";
import { confirmModal } from "../../../components/ui/confirm-modal/confirm-modal.js";
import { createDatePicker } from "../../../components/ui/date-picker/date-picker.js";
import { dropdownMenu } from "../../../components/ui/dropdown-menu/dropdown-menu.js";
import { createInput } from "../../../components/ui/input/input.js";
import { modal } from "../../../components/ui/modal/modal.js";
import { pagination } from "../../../components/ui/pagination/pagination.js";
import { panel } from "../../../components/ui/panel/panel.js";
import { createRadioGroup } from "../../../components/ui/radio/radio.js";
import { createRadioCardGroup } from "../../../components/ui/radio-card/radio-card.js";
import { createSelect } from "../../../components/ui/select/select.js";
import { skeleton } from "../../../components/ui/skeleton/skeleton.js";
import { createSwitch } from "../../../components/ui/switch/switch.js";
import { createTextarea } from "../../../components/ui/textarea/textarea.js";
import { table } from "../../../components/ui/table/table.js";
import { tabs } from "../../../components/ui/tabs/tabs.js";
import { toast } from "../../../components/ui/toast/toast.js";
import { field } from "../../../components/form/field/field.js";
import { createFileUpload } from "../../../components/form/file-upload/file-upload.js";
import { createMultiFileUpload } from "../../../components/form/multi-file-upload/multi-file-upload.js";
import { createPhotoUpload } from "../../../components/form/photo-upload/photo-upload.js";
import { mountAdminLayout } from "../../../components/layouts/admin-layout/admin-layout.js";
import { pageHeader } from "../../../components/layouts/page-header/page-header.js";
import { adminContent } from "../../admin/content.js";
import { getAdminMenu } from "../../admin/menu.js";
import { ADMIN_ROUTES } from "../../admin/routes.js";

const content = adminContent.devUi;
window.seedCmsData = seedCmsData;
document.title = `${content.title} · ${adminContent.brand}`;
const section = (title, children, className) => card({ title, children, className });
const options = content.form.options.map((label, index) => ({ value: String(index + 1), label }));

const main = mountAdminLayout({
  active: "forms",
  title: content.title,
  description: content.description,
  breadcrumb: content.breadcrumb.map((label, index) => ({ label, href: index === 0 ? ADMIN_ROUTES.dashboard : "#" })),
  menu: getAdminMenu(),
  brand: adminContent.brand,
  userName: adminContent.userName,
  labels: {
    skipToContent: adminContent.skipToContent,
    toggleSidebar: adminContent.toggleSidebar,
    userMenuLabel: adminContent.userMenuLabel,
    sidebarLabel: adminContent.menu.admissionsHeader,
  },
  userMenu: [
    { value: "profile", label: adminContent.userMenu.profile, icon: "user" },
    { value: "password", label: adminContent.userMenu.password, icon: "key-round" },
    { type: "divider" },
    { value: "logout", label: adminContent.userMenu.logout, icon: "log-out", tone: "danger" },
  ],
});
main.classList.add("admin-dev-ui");

const buttonExamples = h(
  "div",
  { class: "admin-dev-stack" },
  button({ text: content.labels.primary }),
  button({ text: content.labels.success, variant: "success", iconLeft: "check" }),
  button({ text: content.labels.danger, variant: "danger", iconLeft: "trash" }),
  button({ text: content.labels.light, variant: "light" }),
  button({ text: content.labels.outline, variant: "outline-primary" }),
  button({ text: content.labels.link, variant: "link" }),
  button({ text: content.labels.small, size: "sm", iconLeft: "pencil" }),
  button({ text: content.labels.disabled, disabled: true }),
  button({ text: content.labels.loading, loading: true }),
  button({ text: content.actions.openMenu, variant: "light", iconLeft: "more-horizontal", attrs: { "aria-label": content.actions.openMenu } }),
  button({
    text: content.actions.seed,
    variant: "outline-primary",
    iconLeft: "plus",
    onClick: async (event) => {
      const trigger = event.currentTarget;
      trigger.disabled = true;
      try {
        const result = await seedCmsData();
        toast.show({ type: "success", message: `สร้างข้อมูลแล้ว: ใบสมัคร ${result.applications} · รอบ ${result.rounds} · ฟอร์ม ${result.forms}` });
      } catch (error) {
        toast.show({ type: "error", message: error.message, actionLabel: content.actions.retry });
      } finally {
        trigger.disabled = false;
      }
    },
  }),
);
const menuTrigger = button({ text: content.actions.openMenu, variant: "light", iconRight: "chevron-down" });
const sampleMenu = dropdownMenu({
  trigger: menuTrigger,
  label: content.labels.dropdown,
  items: [
    { label: content.feedback.menuNormal, icon: "pencil" },
    { label: content.feedback.menuDisabled, description: content.feedback.menuDisabledReason, disabled: true },
    { type: "divider" },
    { label: content.feedback.menuDelete, icon: "trash", tone: "danger" },
  ],
});
buttonExamples.append(sampleMenu.el);

const defaultField = field({
  label: content.form.label,
  required: true,
  helper: content.form.help,
  control: ({ id }) => createInput({ id, placeholder: content.form.placeholder, iconLeft: "search" }),
});
const errorField = field({
  label: content.form.optional,
  required: "optional",
  error: content.labels.errorState,
  control: ({ id }) => createInput({ id, value: content.labels.errorState }),
});
const disabledInput = createInput({ value: content.labels.disabled, disabled: true, ariaLabel: content.labels.disabled });
const selectControl = createSelect({ options, value: "2", ariaLabel: content.form.select });
const invalidSelect = createSelect({ options, placeholder: content.form.selectPlaceholder, invalid: true, ariaLabel: content.labels.errorState });
const dateField = field({ label: content.form.select, group: true, control: ({ id, labelId }) => createDatePicker({ id, value: "2026-12-16", ariaLabelledby: labelId }) });
const textarea = createTextarea({ placeholder: content.form.placeholder, ariaLabel: content.form.placeholder }).el;
const textareaError = createTextarea({ value: content.labels.errorState, ariaLabel: content.labels.errorState }).el;
textareaError.setAttribute("aria-invalid", "true");

const checkboxDefault = createCheckbox({ label: content.form.checkbox });
const checkboxChecked = createCheckbox({ label: content.form.checkbox, checked: true });
const checkboxIndeterminate = createCheckbox({ label: content.form.indeterminate, indeterminate: true });
const checkboxDisabled = createCheckbox({ label: content.labels.disabled, checked: true, disabled: true });
const radio = createRadioGroup({
  ariaLabel: content.form.radio,
  options: content.form.radioOptions.map((label, index) => ({ value: String(index), label, disabled: index === 1 })),
  value: "0",
  layout: "stacked",
});
const switchOn = createSwitch({ label: content.form.switch, description: content.form.switchDescription, checked: true });
const switchOff = createSwitch({ label: content.form.switch, description: content.labels.defaultState });
const switchDisabled = createSwitch({ label: content.form.switch, disabled: true, disabledReason: content.form.switchReason });
const radioCards = createRadioCardGroup({
  ariaLabel: content.form.radio,
  value: "copy",
  options: [
    { value: "copy", title: content.form.radioOptions[0], description: content.form.help, content: createSelect({ options, value: "1", ariaLabel: content.form.radioOptions[0] }).el },
    { value: "new", title: content.form.radioOptions[1], description: content.form.help },
  ],
});

const alertExamples = h(
  "div",
  { class: "admin-dev-stack admin-dev-stack--column" },
  ["primary", "info", "success", "warning", "danger"].map((type) => alert({ type, title: type === "info" ? undefined : `${content.feedback.alertTitle} · ${type}`, text: content.feedback.alertText, dismissible: type === "primary" })),
);
// Chip: ใช้ในประโยคเงื่อนไข (N70) และตัวเลือกใน popup เงื่อนไข (C02)
const chipToggles = ["ใช่", "ไม่ใช่"].map((text, index) => chipToggle({ text, pressed: index === 0 }));
const chipExamples = h(
  "div",
  { class: "admin-dev-stack" },
  chip({ text: "ตัวเลือก 1" }),
  chip({ text: "ขึ้นช่อง", tone: "success" }),
  chip({ text: "ไม่ต้องกรอก", tone: "warning" }),
  chip({ text: "รูปนักเรียน", tone: "primary", onRemove: () => {} }),
  ...chipToggles,
  chipToggle({ text: "ปิดใช้งาน", disabled: true }),
);

const badgeExamples = h(
  "div",
  { class: "admin-dev-stack" },
  ["primary", "success", "danger", "warning", "info", "secondary"].flatMap((tone) => [
    badge({ text: tone, tone, style: "solid", dot: false }),
    badge({ text: tone, tone, dot: false }),
  ]),
  badge({ text: content.labels.disabled, tone: "secondary", style: "outline", size: "lg", dot: false }),
);

let standardModal;
standardModal = modal({
  title: content.feedback.modalTitle,
  body: h("p", {}, content.feedback.modalText),
  onClose: () => standardModal.close(),
  footer: [button({ text: content.actions.cancel, variant: "link", onClick: () => standardModal.close() }), button({ text: content.labels.primary, onClick: () => standardModal.close() })],
});
let dangerModal;
dangerModal = confirmModal({
  title: content.feedback.dangerTitle,
  description: content.feedback.dangerText,
  confirmLabel: content.actions.delete,
  cancelLabel: content.actions.cancel,
  tone: "danger",
  cancelVariant: "link",
  onCancel: () => dangerModal.close(),
  onConfirm: () => dangerModal.close(),
});
const sizedModal = (size) => {
  let instance;
  instance = modal({
    title: `${content.feedback.modalTitle} · ${size}`,
    size,
    body: h("p", {}, content.feedback.modalText),
    onClose: () => instance.close(),
    footer: button({ text: content.actions.cancel, variant: "light", onClick: () => instance.close() }),
  });
  return instance;
};
const largeModal = sizedModal("lg");
const extraLargeModal = sizedModal("xl");
const feedbackActions = h(
  "div",
  { class: "admin-dev-stack" },
  button({ text: content.actions.openModal, variant: "light", onClick: () => standardModal.open() }),
  button({ text: content.actions.openModalLg, variant: "light", onClick: () => largeModal.open() }),
  button({ text: content.actions.openModalXl, variant: "light", onClick: () => extraLargeModal.open() }),
  button({ text: content.actions.openDangerModal, variant: "danger", onClick: () => dangerModal.open() }),
  button({ text: content.actions.showToast, variant: "success", onClick: () => toast.show({ type: "success", message: content.feedback.toastSuccess }) }),
  button({ text: content.actions.showErrorToast, variant: "outline-primary", onClick: () => toast.show({ type: "error", message: content.feedback.toastError, actionLabel: content.actions.retry }) }),
);

const n01Description = h(
  "div",
  {},
  content.n01.meta.join(" · "),
  " · ",
  h("span", { class: "admin-dev-unsaved" }, content.n01.unsaved),
);
const n01Header = pageHeader({
  title: content.n01.title,
  description: n01Description,
  actions: [
    button({ text: content.actions.preview, variant: "light", iconLeft: "eye" }),
    button({ text: content.actions.save, variant: "success" }),
    button({ text: content.actions.publish, iconLeft: "send" }),
  ],
  breadcrumb: content.breadcrumb.map((label, index) => ({ label, href: index === 0 ? ADMIN_ROUTES.dashboard : "#" })),
});
const n01Tabs = tabs({ items: content.n01.tabs.map((label, index) => ({ label, value: String(index), href: index ? "#conditions" : "#fields" })), active: "0", label: content.labels.tabList });

const filterRound = createSelect({ options: [{ value: "2570", label: content.a03.filters.round }], value: "2570", ariaLabel: content.a03.filters.round });
const filterSearch = createInput({ placeholder: content.a03.filters.search, iconLeft: "search", ariaLabel: content.a03.filters.search });
const filterLevel = createSelect({ options: [{ value: "all", label: content.a03.filters.level }], value: "all", ariaLabel: content.a03.filters.level });
const filterStatus = createSelect({ options: [{ value: "all", label: content.a03.filters.status }], value: "all", ariaLabel: content.a03.filters.status });
const rowObjects = content.a03.rows.map(([applicationNo, name, level, submittedAt, status, tone]) => ({ applicationNo, name, level, submittedAt, status, tone }));
const applicationsTable = table({
  caption: content.sections.table,
  columns: [
    { key: "applicationNo", label: content.a03.columns[0], render: (row) => h("a", { href: "#application", class: "data-table__primary" }, row.applicationNo) },
    { key: "name", label: content.a03.columns[1] },
    { key: "level", label: content.a03.columns[2] },
    { key: "submittedAt", label: content.a03.columns[3] },
    { key: "status", label: content.a03.columns[4], render: (row) => badge({ text: row.status, tone: row.tone, style: row.tone === "secondary" ? "subtle" : "solid", dot: false }) },
    { key: "actions", label: content.a03.columns[5], render: () => h("div", { class: "data-table__actions" }, button({ text: content.actions.details, variant: "light", size: "sm" })) },
  ],
  rows: rowObjects,
});
const filterBar = h("div", { class: "admin-dev-filter-bar" }, filterRound.el, filterSearch.el, filterLevel.el, filterStatus.el, button({ text: content.actions.search }));
const tableCard = card({ className: "admin-dev-table-card", children: [filterBar, applicationsTable.el, h("div", { class: "admin-dev-pagination" }, pagination({ current: 1, total: 4, label: content.labels.pagination }))] });

const emptyTable = table({ columns: [{ key: "value", label: content.labels.defaultState }], rows: [], emptyText: content.labels.empty });
const loadingExamples = h("div", { class: "admin-dev-grid" }, panel(content.feedback.alertText), h("div", { class: "admin-dev-skeleton-lines" }, skeleton(), skeleton(), skeleton()), emptyTable.el);

// ตัวอย่างช่องแนบไฟล์ (ใช้ในฟอร์มฝั่งผู้ปกครอง) · เลือกไฟล์แล้วแสดงสถานะแนบแล้วทันที ไม่อัปโหลดจริง
const demoFile = createFileUpload({ variant: "drop", accept: ".pdf,.jpg,.png", maxSizeMB: 5, hint: "รองรับ PDF, JPG, PNG ขนาดไม่เกิน 5 MB", onChange: (file) => demoFile.setValue(file) });
const demoPhoto = createPhotoUpload({ caption: "ยังไม่มีรูป", onChange: (file) => demoPhoto.setValue(file) });
let demoFiles = [];
const demoMulti = createMultiFileUpload({ accept: ".pdf,.jpg,.png", maxFiles: 3, onAdd: (files) => { demoFiles = [...demoFiles, ...files]; demoMulti.setItems(demoFiles.map((file) => ({ name: file.name, size: file.size }))); }, onRemove: (index) => { demoFiles = demoFiles.filter((_, i) => i !== index); demoMulti.setItems(demoFiles.map((file) => ({ name: file.name, size: file.size }))); } });
const uploadExamples = h("div", { class: "admin-dev-stack admin-dev-stack--column" }, demoFile.el, demoPhoto.el, demoMulti.el);

main.append(
  section(content.sections.buttons, buttonExamples),
  section(content.sections.forms, h("div", { class: "admin-dev-stack admin-dev-stack--column" }, h("div", { class: "admin-dev-form-grid" }, defaultField.el, errorField.el, h("div", { class: "admin-dev-control-state" }, h("span", { class: "admin-dev-state-label" }, content.labels.disabled), disabledInput.el), h("div", { class: "admin-dev-control-state" }, h("span", { class: "admin-dev-state-label" }, content.form.select), selectControl.el), h("div", { class: "admin-dev-control-state" }, h("span", { class: "admin-dev-state-label" }, content.labels.errorState), invalidSelect.el), dateField.el, textarea, textareaError), h("div", { class: "admin-dev-grid" }, h("div", { class: "admin-dev-stack admin-dev-stack--column" }, checkboxDefault.el, checkboxChecked.el, checkboxIndeterminate.el, checkboxDisabled.el), radio.el, h("div", { class: "admin-dev-stack admin-dev-stack--column" }, switchOn.el, switchOff.el, switchDisabled.el), radioCards.el))),
  section(content.sections.feedback, h("div", { class: "admin-dev-stack admin-dev-stack--column" }, alertExamples, badgeExamples, chipExamples, feedbackActions)),
  section(content.sections.navigation, h("div", { class: "admin-dev-stack admin-dev-stack--column" }, sampleMenu.el.cloneNode(true), pagination({ current: 2, total: 4, label: content.labels.pagination }))),
  section(content.sections.header, h("div", { class: "admin-dev-demo-frame" }, n01Header, h("div", { class: "admin-dev-demo-tabs" }, n01Tabs.el))),
  section(content.sections.table, tableCard),
  section(content.sections.loading, loadingExamples),
  section(content.sections.uploads, uploadExamples),
);
