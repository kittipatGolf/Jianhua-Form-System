import { h, replace } from "../../lib/dom.js";
import { setCurrentApplicationId } from "../../lib/storage.js";
import { getAdminApplication, getFormOptions, resolveFileUrl, reviewAdminApplication } from "../../api/index.js";
import { alert } from "../../../components/ui/alert/alert.js";
import { badge } from "../../../components/ui/badge/badge.js";
import { button, updateButton } from "../../../components/ui/button/button.js";
import { card } from "../../../components/ui/card/card.js";
import { modal } from "../../../components/ui/modal/modal.js";
import { createRadioGroup } from "../../../components/ui/radio/radio.js";
import { tabs } from "../../../components/ui/tabs/tabs.js";
import { createTextarea } from "../../../components/ui/textarea/textarea.js";
import { field } from "../../../components/form/field/field.js";
import { adminContent } from "../../admin/content.js";
import { adminGrade, adminStudentName, formatAdminDateTime } from "../../admin/format.js";
import { mountProtectedAdminLayout, setAdminHeader } from "../../admin/guard.js";
import { loadingState } from "../../admin/page-states.js";
import { ADMIN_ROUTES } from "../../admin/routes.js";
import { adminApplicationStatus, canReviewApplication } from "../../admin/status.js";
import { buildApplicationSummary } from "../../apply/summary.js";

const text = adminContent.application;
const id = new URLSearchParams(window.location.search).get("id");
let application;
let options;

// โครงหน้าวาดทันที (หัวเรื่องชั่วคราว) · ข้อมูลใบสมัครโหลดเข้าพื้นที่เนื้อหา แล้วค่อยเติมชื่อและปุ่มบนหัวหน้า
const crumbs = (label) => [
  { label: "หน้าแรก", href: ADMIN_ROUTES.dashboard },
  { label: "ระบบรับสมัคร" },
  { label: "รายการใบสมัคร", href: ADMIN_ROUTES.applications },
  { label },
];
const main = await mountProtectedAdminLayout({ active: "applications", title: text.loadingTitle, breadcrumb: crumbs(text.loadingTitle) });
if (main) await load();

async function load() {
  main.replaceChildren(h("div", { class: "admin-stack" }, loadingState(4), loadingState(6)));
  try {
    [application, options] = await Promise.all([getAdminApplication(id), getFormOptions()]);
  } catch (error) {
    setAdminHeader(main, { title: "ไม่พบใบสมัคร", breadcrumb: crumbs("ไม่พบข้อมูล") });
    main.replaceChildren(alert({ type: "danger", title: "ไม่พบใบสมัคร", text: error.message || "รายการนี้อาจถูกลบไปแล้ว", action: button({ text: adminContent.states.retry, variant: "light", size: "sm", onClick: load }) }));
    return;
  }
  main.replaceChildren();
  renderApplication();
}

function renderApplication() {
  const studentName = adminStudentName(application);
  const status = adminApplicationStatus(application);
  document.title = `${studentName} · ${adminContent.brand}`;

  let passModal;
  let rejectModal;
  const actions = [
    button({
      text: text.download,
      variant: "light",
      iconLeft: "download",
      onClick: () => {
        setCurrentApplicationId(application.id);
        window.open(`/apply/print.html?id=${encodeURIComponent(application.id)}`, "_blank", "noopener");
      },
    }),
  ];
  if (canReviewApplication(application)) {
    actions.push(
      button({ text: text.reject, variant: "danger", iconLeft: "x", onClick: () => rejectModal?.open() }),
      button({ text: text.pass, variant: "success", iconLeft: "check", onClick: () => passModal?.open() }),
    );
  }

  setAdminHeader(main, {
    title: studentName,
    description: `${application.no} · ${adminGrade(application, options)} · สมัครเมื่อ ${formatAdminDateTime(application.createdAt)}`,
    actions,
    breadcrumb: crumbs(studentName),
  });
  passModal = createPassModal(studentName);
  rejectModal = createRejectModal(studentName);
  main.classList.add("admin-application-detail");

  const tabSlot = h("div", { class: "admin-application-tabs__body" });
  const tabControl = tabs({
    label: "รายละเอียดใบสมัคร",
    active: "details",
    items: [
      { value: "details", label: text.tabs[0] },
      { value: "files", label: `${text.tabs[1]} (${collectFiles(application.form).length + (application.slip ? 1 : 0)})` },
      { value: "history", label: text.tabs[2] },
    ],
    onChange: (value) => renderTab(value, tabSlot),
  });
  renderTab("details", tabSlot);

  // ผ่านการตรวจ = slip-approved หรือมอบตัวแล้ว (handover-done เกิดหลังผ่านเท่านั้น)
  const passed = ["slip-approved", "handover-done"].includes(application.status);
  const handedOver = application.status === "handover-done";
  const reviewAlert = application.review && application.status !== "slip-pending"
    ? alert({
        type: passed ? "success" : "danger",
        title: passed ? (handedOver ? text.resultHandedOver : text.resultPassed) : `${text.resultRejected} · ${status.label.replace("ไม่ผ่าน · ", "")}`,
        text: application.review.note || (handedOver ? text.resultHandedOverHint : passed ? text.resultPassedHint : text.resultRejectedHint),
      })
    : application.status === "submitted"
      ? alert({ type: "warning", text: text.cannotReview })
      : null;

  const left = h("div", { class: "admin-application-detail__left" }, reviewAlert, tabControl.el, tabSlot);
  const right = h("aside", { class: "admin-application-detail__right" }, statusCard(status), paymentCard());
  main.append(h("div", { class: "admin-application-detail__grid" }, left, right));
}

function renderTab(value, slot) {
  if (value === "details") {
    const summaries = buildApplicationSummary(application.form, options).map((step) => card({
      title: step.title,
      className: "admin-summary-card",
      children: step.groups.map((group) => h(
        "div",
        { class: "admin-summary-group" },
        group.heading && h("h3", { class: "admin-summary-group__title" }, group.heading),
        group.items.map((item) => h("div", { class: "admin-summary-row" }, h("dt", {}, item.label), h("dd", {}, item.value || "—"))),
      )),
    }));
    replace(slot, summaries);
    return;
  }
  if (value === "files") {
    const files = [...collectFiles(application.form), ...(application.slip ? [{ path: "หลักฐานการชำระเงิน", file: application.slip }] : [])];
    replace(slot, card({ title: text.tabs[1], children: files.length ? files.map(fileRow) : h("p", { class: "c-muted" }, "ไม่มีไฟล์แนบ") }));
    return;
  }
  replace(slot, card({ title: text.tabs[2], children: historyList(application.history || []) }));
}

function collectFiles(value, path = "", output = []) {
  if (value?.name && Object.hasOwn(value, "url")) {
    output.push({ path: path || value.name, file: value });
  } else if (Array.isArray(value)) {
    value.forEach((item, index) => collectFiles(item, `${path}.${index}`, output));
  } else if (value && typeof value === "object") {
    Object.entries(value).forEach(([key, child]) => collectFiles(child, path ? `${path}.${key}` : key, output));
  }
  return output;
}

function fileRow(entry) {
  return h(
    "div",
    { class: "admin-file-row" },
    h("div", {}, h("strong", {}, entry.file.name), h("span", { class: "admin-file-row__path" }, entry.path)),
    button({ text: "เปิดดู", variant: "light", size: "sm", onClick: async () => { const url = await resolveFileUrl(entry.file.url); if (url) window.open(url, "_blank", "noopener"); } }),
  );
}

function statusCard(status) {
  return card({
    title: text.statusCard,
    actions: badge({ text: status.label, tone: status.tone, style: status.style, dot: false }),
    className: "admin-status-card",
    children: historyList(application.history || [], true),
  });
}

function historyLabel(type) {
  return {
    submitted: "ส่งใบสมัครแล้ว",
    "slip-submitted": "แนบหลักฐานการชำระเงินแล้ว",
    "slip-resubmitted": "แนบหลักฐานการชำระเงินใหม่แล้ว",
    "review-passed": "ผ่านการตรวจ",
    "review-rejected": "บันทึกผลตรวจแล้ว",
    "handover-done": "มอบตัวแล้ว",
  }[type] || type;
}
function historyList(history, compact = false) {
  if (!history.length) return h("p", { class: "c-muted" }, "ยังไม่มีประวัติ");
  return h("ol", { class: `admin-timeline${compact ? " admin-timeline--compact" : ""}` }, [...history].reverse().map((item) => h(
    "li",
    { class: "admin-timeline__item" },
    h("span", { class: "admin-timeline__dot", "aria-hidden": "true" }),
    h("div", {}, h("strong", {}, historyLabel(item.type)), h("span", {}, `${formatAdminDateTime(item.at)} · ${item.by || "ระบบ"}`), item.note && h("p", {}, item.note)),
  )));
}

function paymentCard() {
  const slip = application.slip;
  if (!slip) return card({ title: text.paymentCard, className: "admin-payment-card", children: h("p", { class: "c-muted" }, "ยังไม่มีหลักฐานการชำระเงิน") });
  const isPdf = slip.mime === "application/pdf" || /\.pdf$/i.test(slip.name || "");
  const urlPromise = resolveFileUrl(slip.url);
  let imageModal;
  const openFull = async () => {
    const url = await urlPromise;
    if (!url) return;
    if (isPdf) return void window.open(url, "_blank", "noopener");
    imageModal = imageModal || modal({ title: text.paymentCard, body: h("img", { class: "admin-payment-full-image", alt: text.paymentCard }), onClose: () => imageModal.close() });
    imageModal.el.querySelector("img").src = url;
    imageModal.open();
  };
  // พื้นที่ภาพ: ระหว่างอ่านไฟล์เป็น skeleton · ได้ภาพ = แสดงภาพจริง · PDF หรืออ่านไม่ได้ = ข้อความแทน
  const preview = h("button", { type: "button", class: "admin-payment-preview focus-ring", "aria-label": text.fullImage, "aria-busy": "true", onClick: openFull }, h("span", { class: "admin-state__bar admin-payment-preview__loading" }));
  const fullButton = button({ text: text.fullImage, variant: "light", size: "sm", iconLeft: "eye", onClick: openFull });
  urlPromise.then((url) => {
    preview.removeAttribute("aria-busy");
    if (!url || isPdf) {
      preview.replaceChildren(h("span", {}, isPdf ? "ไฟล์ PDF (คลิกเพื่อเปิด)" : "ไม่พบไฟล์ภาพ"));
      preview.disabled = !url;
      fullButton.disabled = !url;
      return;
    }
    const img = h("img", { class: "admin-payment-preview__image", src: url, alt: `${text.paymentCard} ${slip.name}` });
    img.addEventListener("error", () => preview.replaceChildren(h("span", {}, "เปิดไฟล์ภาพไม่ได้")));
    preview.replaceChildren(img);
  });
  return card({
    title: text.paymentCard,
    className: "admin-payment-card",
    children: [
      preview,
      h("div", { class: "admin-file-row admin-payment-file" }, h("strong", { class: "admin-payment-file__name", title: slip.name }, slip.name), fullButton),
      h("dl", { class: "admin-payment-meta" }, h("div", {}, h("dt", {}, "ยอดที่ต้องชำระ"), h("dd", {}, "100 บาท")), h("div", {}, h("dt", {}, "แนบเมื่อ"), h("dd", {}, formatAdminDateTime(application.slipAt || application.createdAt)))),
    ],
  });
}

function createPassModal(studentName) {
  let instance;
  let confirm;
  instance = modal({
    title: text.passTitle,
    body: h("p", {}, text.passText(studentName)),
    onClose: () => instance.close(),
    footer: [
      button({ text: "ยกเลิก", variant: "link", onClick: () => instance.close() }),
      (confirm = button({ text: text.passConfirm, variant: "success", onClick: async () => { updateButton(confirm, { loading: true }); await reviewAdminApplication(application.id, { result: "passed" }); location.reload(); } })),
    ],
  });
  return instance;
}

function createRejectModal(studentName) {
  let reason = "slip";
  let instance;
  let confirm;
  let note;
  const radios = createRadioGroup({ ariaLabel: "เหตุผลที่ไม่ผ่าน", layout: "stacked", value: reason, options: text.reasons.map((item) => ({ value: item.value, label: `${item.label} — ${item.description}` })), onChange: (value) => { reason = value; } });
  const noteField = field({ label: text.noteLabel, required: "optional", control: ({ id }) => { note = createTextarea({ id, rows: 4 }); return note; } });
  instance = modal({
    title: text.rejectTitle,
    size: "lg",
    body: h("div", { class: "admin-review-form" }, h("p", {}, text.rejectPrompt(studentName)), radios.el, noteField.el),
    onClose: () => instance.close(),
    footer: [
      button({ text: "ยกเลิก", variant: "link", attrs: { autofocus: true }, onClick: () => instance.close() }),
      (confirm = button({ text: text.rejectConfirm, variant: "danger", onClick: async () => { updateButton(confirm, { loading: true }); await reviewAdminApplication(application.id, { result: "rejected", reason, note: note.focusEl.value.trim() }); location.reload(); } })),
    ],
  });
  return instance;
}
