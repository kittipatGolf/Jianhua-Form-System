import { errorMessage, getAdminRound, listAdminForms, updateAdminRound, uploadFile } from "../../api/index.js";
import { h } from "../../lib/dom.js";
import { button, updateButton } from "../../../components/ui/button/button.js";
import { card } from "../../../components/ui/card/card.js";
import { createCheckbox } from "../../../components/ui/checkbox/checkbox.js";
import { createInput } from "../../../components/ui/input/input.js";
import { modal } from "../../../components/ui/modal/modal.js";
import { createSelect } from "../../../components/ui/select/select.js";
import { createSwitch } from "../../../components/ui/switch/switch.js";
import { toast } from "../../../components/ui/toast/toast.js";
import { field } from "../../../components/form/field/field.js";
import { adminContent } from "../../admin/content.js";
import { mountProtectedAdminLayout, setAdminHeader } from "../../admin/guard.js";
import { errorState, loadingState } from "../../admin/page-states.js";
import { ADMIN_ROUTES } from "../../admin/routes.js";

const year = Number(new URLSearchParams(location.search).get("year"));
let round;
let forms;
let dirty = false;
const title = `ปีการศึกษา ${year}`;
document.title = `${title} · ${adminContent.brand}`;
const saveButton = button({ text: "บันทึก", variant: "success", disabled: true, onClick: save });
// โครงหน้าและหัวเรื่องจากปีใน URL วาดทันที · ข้อมูลรอบโหลดเข้าพื้นที่เนื้อหา
const main = await mountProtectedAdminLayout({
  active: "rounds", title,
  breadcrumb: [{ label: "หน้าแรก", href: ADMIN_ROUTES.dashboard }, { label: "ระบบรับสมัคร" }, { label: "รอบรับสมัคร", href: ADMIN_ROUTES.rounds }, { label: title }],
  actions: [saveButton],
});
if (main) await load();

async function load() {
  main.replaceChildren(loadingState(3), loadingState(2), loadingState(5));
  try {
    [round, forms] = await Promise.all([getAdminRound(year), listAdminForms()]);
    round = structuredClone(round);
  } catch (error) {
    main.replaceChildren(errorState(error, load));
    return;
  }
  main.replaceChildren();
  setAdminHeader(main, {
    description: `${round.state === "draft" ? "ฉบับร่าง" : round.isOpen ? "เปิดรับสมัคร" : "ปิดรับแล้ว"} · ผู้ปกครองจะมองเห็นสถานะและข้อมูลชำระเงินจากรอบนี้`,
    actions: [button({ text: "ดูตัวอย่างฟอร์ม", variant: "light", iconLeft: "eye", href: ADMIN_ROUTES.formPreview(round.formId) }), saveButton],
  });
  saveButton.disabled = false;
  render();
}

const set = (key, value) => { round[key] = value; dirty = true; document.title = `• ${title} · ${adminContent.brand}`; };

function inputField(label, key, options = {}) {
  return field({ label, required: options.required, helper: options.helper, control: (a) => createInput({ ...a, value: round[key] ?? "", ...options, onInput: (value) => set(key, options.type === "number" ? Number(value) : value) }) }).el;
}

function render() {
  const openSwitch = createSwitch({
    checked: Boolean(round.isOpen), label: "เปิดรับสมัคร",
    description: "เปิดให้ผู้ปกครองเริ่มกรอกใบสมัครได้ (เปิดได้ครั้งละหนึ่งรอบ)",
    onChange: (value) => set("isOpen", value),
  });
  const formSelect = field({ label: "ฟอร์มที่ใช้", required: true, helper: "เมื่อมีผู้สมัครแล้วไม่ควรเปลี่ยนฟอร์ม", control: (a) => createSelect({ ...a, value: round.formId || "", options: forms.map((form) => ({ value: form.id, label: form.name })), onChange: (value) => set("formId", value) }) });
  const qrInput = h("input", { type: "file", accept: "image/png,image/jpeg", hidden: true, onChange: async () => {
    const file = qrInput.files?.[0];
    if (!file) return;
    const uploaded = await uploadFile(file);
    set("qrSrc", uploaded.url);
    set("qrName", uploaded.name);
    qrName.textContent = `${uploaded.name} · ${(uploaded.size / 1024 / 1024).toFixed(2)} MB`;
  } });
  const qrName = h("span", { class: "admin-file-name" }, round.qrName || (round.qrSrc ? "มีไฟล์ QR Code แล้ว" : "ยังไม่ได้อัปโหลด QR Code"));
  const qrControl = h("div", { class: "admin-upload-row" }, qrName, qrInput, button({ text: round.qrSrc ? "เปลี่ยน" : "อัปโหลด", variant: "link", onClick: () => qrInput.click() }), round.qrSrc && button({ text: "ลบ", variant: "link", onClick: () => { set("qrSrc", ""); set("qrName", ""); qrName.textContent = "ยังไม่ได้อัปโหลด QR Code"; } }));

  main.append(
    card({ title: "ข้อมูลรอบ", children: h("div", { class: "admin-round-form-grid" }, inputField("ปีการศึกษา", "year", { type: "number", required: true, readOnly: true }), inputField("วันเปิดรับสมัคร", "openDate", { type: "date", required: true }), inputField("วันปิดรับสมัคร", "closeDate", { type: "date", required: true }), h("div", { class: "admin-round-form-grid__full" }, openSwitch.el)) }),
    card({ title: "ฟอร์มสมัคร", children: formSelect.el }),
    card({ title: "ค่าสมัครและบัญชีรับเงิน", children: h("div", { class: "admin-round-form-grid" }, inputField("ค่าสมัคร (บาท)", "fee", { type: "number", required: true }), inputField("ธนาคาร", "bank", { required: true }), inputField("เลขที่บัญชี", "accountNo", { required: true }), inputField("ชื่อบัญชี", "accountName", { required: true }), h("div", { class: "admin-round-form-grid__full" }, inputField("ข้อความเรื่องการคืนเงิน", "refundText")), h("div", { class: "admin-round-form-grid__full" }, field({ label: "QR Code รับเงิน", helper: "รองรับ PNG, JPG ขนาดไม่เกิน 5 MB", control: qrControl }).el)) }),
    gradeCard(),
    card({ title: "เอกสารที่ต้องเตรียม", actions: button({ text: "แก้ไข", variant: "link", onClick: openDocuments }), children: h("p", { class: "c-muted" }, `${round.documents?.length || 0} รายการ · แสดงในหน้าเตรียมไฟล์ก่อนเริ่มกรอกใบสมัคร`) }),
  );
}

function gradeCard() {
  const groups = [
    ["อนุบาล", ["อ.1", "อ.2", "อ.3"]],
    ["ประถมศึกษา", ["ป.1", "ป.2", "ป.3", "ป.4", "ป.5", "ป.6"]],
    ["มัธยมศึกษาตอนต้น", ["ม.1", "ม.2", "ม.3"]],
    ["มัธยมศึกษาตอนปลาย", ["ม.4", "ม.5", "ม.6"]],
  ];
  const body = h("div", { class: "admin-grade-groups" });
  groups.forEach(([label, grades]) => {
    const controls = [];
    const selected = () => grades.filter((grade) => round.grades?.includes(grade));
    let all;
    const syncAll = () => { all.setValue(selected().length === grades.length); all.setIndeterminate(selected().length > 0 && selected().length < grades.length); };
    all = createCheckbox({ label: `${label} (ทั้งหมด)`, checked: selected().length === grades.length, indeterminate: selected().length > 0 && selected().length < grades.length, onChange: (checked) => {
      const outside = (round.grades || []).filter((grade) => !grades.includes(grade));
      set("grades", checked ? [...outside, ...grades] : outside);
      controls.forEach((control) => control.setValue(checked));
      syncAll();
    } });
    grades.forEach((grade) => controls.push(createCheckbox({ label: gradeLabel(grade), checked: round.grades?.includes(grade), onChange: (checked) => {
      set("grades", checked ? [...new Set([...(round.grades || []), grade])] : (round.grades || []).filter((item) => item !== grade));
      syncAll();
    } })));
    body.append(h("div", { class: "admin-grade-group" }, all.el, h("div", { class: "admin-grade-options" }, controls.map((control) => control.el))));
  });
  return card({ title: "ระดับชั้นที่เปิดรับ", children: [h("p", { class: "c-muted" }, "ถ้าเลือกระดับชั้นนี้ออก ผู้สมัครจะไม่เห็นตัวเลือกนั้น"), body] });
}

function gradeLabel(grade) {
  const [level, no] = grade.split(".");
  return `${level === "อ" ? "อนุบาล" : level === "ป" ? "ประถมศึกษาปีที่" : "มัธยมศึกษาปีที่"} ${no}`;
}

function openDocuments() {
  const draft = [...(round.documents || [])];
  const list = h("div", { class: "admin-document-list" });
  const draw = () => {
    list.replaceChildren(...draft.map((value, index) => {
      const input = createInput({ value, ariaLabel: `เอกสารรายการที่ ${index + 1}`, onInput: (next) => { draft[index] = next; } });
      return h("div", { class: "admin-document-row" }, input.el,
        button({ text: "ขึ้น", variant: "light", size: "sm", disabled: index === 0, onClick: () => { [draft[index - 1], draft[index]] = [draft[index], draft[index - 1]]; draw(); } }),
        button({ text: "ลง", variant: "light", size: "sm", disabled: index === draft.length - 1, onClick: () => { [draft[index + 1], draft[index]] = [draft[index], draft[index + 1]]; draw(); } }),
        button({ text: "ลบ", variant: "light", size: "sm", onClick: () => { draft.splice(index, 1); draw(); } }));
    }));
  };
  draw();
  let dialog;
  dialog = modal({ title: "รายการเอกสารที่ต้องเตรียม", size: "xl", body: h("div", { class: "admin-modal-form" }, list, button({ text: "เพิ่มรายการ", variant: "light", iconLeft: "plus", onClick: () => { draft.push(""); draw(); } })), onClose: () => dialog.close(), footer: [button({ text: "ยกเลิก", variant: "secondary", onClick: () => dialog.close() }), button({ text: "บันทึกรายการ", onClick: () => { set("documents", draft.map((item) => item.trim()).filter(Boolean)); dialog.close(); } })] });
  dialog.open();
}

async function save() {
  if (!round.openDate || !round.closeDate || !round.formId || round.closeDate < round.openDate) {
    toast.show({ type: "error", message: "กรุณาตรวจสอบวันที่รับสมัครและฟอร์มที่ใช้" });
    return;
  }
  const existing = await getAdminRound(year);
  if (!existing.isOpen && round.isOpen) return confirmOpening();
  await persist();
}

function confirmOpening() {
  let dialog;
  dialog = modal({ title: "ยืนยันการเปิดรับสมัคร", role: "alertdialog", accent: true, body: h("p", {}, `เมื่อเปิดปีการศึกษา ${round.year} ระบบจะปิดรอบอื่นที่กำลังเปิดอยู่โดยอัตโนมัติ`), onClose: () => dialog.close(), footer: [button({ text: "ยกเลิก", variant: "secondary", onClick: () => dialog.close() }), button({ text: "ยืนยันเปิดรับสมัคร", variant: "success", onClick: async () => { dialog.close(); await persist(); } })] });
  dialog.open();
}

async function persist() {
  updateButton(saveButton, { loading: true });
  try {
    round = await updateAdminRound(year, round);
    dirty = false;
    document.title = `${title} · ${adminContent.brand}`;
    toast.show({ type: "success", message: "บันทึกแล้ว" });
  } catch (error) {
    toast.show({ type: "error", message: errorMessage(error) });
  } finally {
    updateButton(saveButton, { loading: false });
  }
}

window.addEventListener("beforeunload", (event) => {
  if (!dirty) return;
  event.preventDefault();
  event.returnValue = "";
});
