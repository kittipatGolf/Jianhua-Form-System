import { createAdminRound, listAdminApplications, listAdminForms, listAdminRounds } from "../../api/index.js";
import { h } from "../../lib/dom.js";
import { badge } from "../../../components/ui/badge/badge.js";
import { button } from "../../../components/ui/button/button.js";
import { card } from "../../../components/ui/card/card.js";
import { createInput } from "../../../components/ui/input/input.js";
import { modal } from "../../../components/ui/modal/modal.js";
import { createSelect } from "../../../components/ui/select/select.js";
import { table } from "../../../components/ui/table/table.js";
import { field } from "../../../components/form/field/field.js";
import { adminContent } from "../../admin/content.js";
import { mountProtectedAdminLayout } from "../../admin/guard.js";
import { formatAdminDate } from "../../admin/format.js";
import { ADMIN_ROUTES } from "../../admin/routes.js";
import { loadInto, tableSkeleton } from "../../admin/page-states.js";

const text = adminContent.rounds;
document.title = `${text.title} · ${adminContent.brand}`;
const main = await mountProtectedAdminLayout({
  active: "rounds", title: text.title, description: text.description,
  breadcrumb: [{ label: "หน้าแรก", href: ADMIN_ROUTES.dashboard }, { label: "ระบบรับสมัคร" }, { label: text.title }],
  actions: button({ text: text.create, iconLeft: "plus", onClick: openCreate }),
});
const listSlot = h("div");
if (main) {
  main.append(h("div", { class: "admin-rounds-notice" }, "ก่อนสร้างรอบใหม่ เลือกได้ว่าจะคัดลอกการตั้งค่าจากรอบเดิมหรือเริ่มใหม่ทั้งหมด"), card({ className: "admin-list-card", children: listSlot }));
  render();
}

// โหลดใหม่เฉพาะแถวตาราง (หัวหน้าและคำอธิบายอยู่กับที่)
function render() {
  return loadInto(listSlot, async () => {
  const [rounds, forms] = await Promise.all([listAdminRounds(), listAdminForms()]);
  const counts = Object.fromEntries(await Promise.all(rounds.map(async (round) => [round.year, (await listAdminApplications({ year: round.year })).length])));
  const formNames = Object.fromEntries(forms.map((form) => [form.id, form.name]));
  const state = (round) => round.isOpen
    ? { label: "เปิดรับสมัคร", tone: "success" }
    : round.state === "draft" ? { label: "ฉบับร่าง", tone: "secondary" } : { label: "ปิดรับแล้ว", tone: "secondary" };
  const listing = table({ caption: text.title, emptyText: text.empty, rows: rounds, columns: [
    { key: "year", label: text.columns[0], render: (round) => String(round.year) },
    { key: "period", label: text.columns[1], render: (round) => `${formatAdminDate(round.openDate)} – ${formatAdminDate(round.closeDate)}` },
    { key: "count", label: text.columns[2], render: (round) => String(counts[round.year] || 0) },
    { key: "form", label: text.columns[3], render: (round) => formNames[round.formId] || "—" },
    { key: "state", label: text.columns[4], render: (round) => { const item = state(round); return badge({ text: item.label, tone: item.tone, dot: false }); } },
    { key: "actions", label: text.columns[5], render: (round) => h("div", { class: "data-table__actions" }, button({ text: "ดูตัวอย่าง", variant: "light", size: "sm", href: ADMIN_ROUTES.formPreview(round.formId) }), button({ text: "แก้ไข", variant: "success", size: "sm", iconLeft: "pencil", href: ADMIN_ROUTES.round(round.year) })) },
  ] });
    return listing.el;
  }, { skeleton: () => tableSkeleton(text.columns) });
}

async function openCreate() {
  const rounds = await listAdminRounds();
  let yearValue = String(Math.max(...rounds.map((round) => round.year)) + 1);
  let sourceValue = "";
  const yearField = field({ label: text.year, required: true, control: (a) => createInput({ ...a, value: yearValue, type: "number", onInput: (value) => { yearValue = value; yearField.setError(""); } }) });
  const sourceField = field({ label: text.source, control: (a) => createSelect({ ...a, value: sourceValue, options: [{ value: "", label: text.fromScratch }, ...rounds.map((round) => ({ value: String(round.year), label: `${text.duplicate} ${round.year}` }))], onChange: (value) => { sourceValue = value; } }) });
  let dialog;
  const create = async () => {
    const year = Number(yearValue);
    if (!Number.isInteger(year) || year < 2500) return yearField.setError("กรุณาระบุปีการศึกษาให้ถูกต้อง");
    if (rounds.some((round) => round.year === year)) return yearField.setError("ปีการศึกษานี้มีอยู่แล้ว");
    const source = rounds.find((round) => String(round.year) === sourceValue);
    const base = source ? { ...source } : { openDate: "", closeDate: "", formId: "", fee: 100, bank: "", accountNo: "", accountName: "", refundText: "เมื่อชำระแล้วไม่จ่ายคืนทุกกรณี", qrSrc: "", grades: [], documents: [] };
    await createAdminRound({ ...base, year, isOpen: false, state: "draft" });
    dialog.close();
    location.href = ADMIN_ROUTES.round(year);
  };
  dialog = modal({ title: text.createTitle, body: h("div", { class: "admin-modal-form" }, yearField.el, sourceField.el), onClose: () => dialog.close(), footer: [button({ text: "ยกเลิก", variant: "secondary", onClick: () => dialog.close() }), button({ text: text.create, onClick: create })] });
  dialog.open();
}
