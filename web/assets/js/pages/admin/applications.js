import { h } from "../../lib/dom.js";
import { downloadUtf8Csv, flattenForCsv } from "../../lib/csv.js";
import { getFormOptions, listAdminApplications, listAdminRounds } from "../../api/index.js";
import { badge } from "../../../components/ui/badge/badge.js";
import { button } from "../../../components/ui/button/button.js";
import { card } from "../../../components/ui/card/card.js";
import { createInput } from "../../../components/ui/input/input.js";
import { pagination } from "../../../components/ui/pagination/pagination.js";
import { createSelect } from "../../../components/ui/select/select.js";
import { skeleton } from "../../../components/ui/skeleton/skeleton.js";
import { table } from "../../../components/ui/table/table.js";
import { adminContent } from "../../admin/content.js";
import { adminGrade, adminGradeKey, adminStudentName, formatAdminDateTime } from "../../admin/format.js";
import { mountProtectedAdminLayout } from "../../admin/guard.js";
import { loadInto, tableSkeleton } from "../../admin/page-states.js";
import { ADMIN_ROUTES } from "../../admin/routes.js";
import { ADMIN_APPLICATION_STATUSES, adminApplicationStatus } from "../../admin/status.js";

const text = adminContent.applications;
document.title = `${text.title} · ${adminContent.brand}`;
const params = new URLSearchParams(window.location.search);
const state = {
  year: params.get("year") || "2570",
  query: params.get("query") || "",
  grade: params.get("grade") || "",
  status: params.get("status") || "",
  page: Math.max(1, Number(params.get("page")) || 1),
};
const PAGE_SIZE = 10;
// ใช้แปลงรหัสระดับชั้นเป็นชื่อ (โหลดครั้งเดียว ถ้าโหลดไม่ได้ก็แสดงรหัสแทน)
const gradeOptions = getFormOptions().catch(() => ({}));

const main = await mountProtectedAdminLayout({
  active: "applications",
  title: text.title,
  description: text.description,
  breadcrumb: [
    { label: "หน้าแรก", href: ADMIN_ROUTES.dashboard },
    { label: "ระบบรับสมัคร" },
    { label: text.title },
  ],
  actions: button({ text: text.export, variant: "light", iconLeft: "download", onClick: exportCurrent }),
});

// โครงหน้า (ตัวกรอง หัวตาราง) วาดครั้งเดียว · เปลี่ยนตัวกรอง/หน้า = โหลดใหม่เฉพาะสถิติและแถวตาราง
const COLUMNS = text.columns;
const statsSlot = h("div", { class: "admin-stats-grid" });
const tableSlot = h("div");
const pagerSlot = h("div", { class: "admin-list-card__footer" });
const yearSelect = createSelect({ value: state.year, ariaLabel: "รอบรับสมัคร", options: [{ value: state.year, label: state.year ? `รอบรับสมัคร ปีการศึกษา ${state.year}` : text.allRounds }], onChange: (value) => { setFilter("year", value); state.grade = ""; refresh(); } });
const searchInput = createInput({ value: state.query, placeholder: text.searchPlaceholder, iconLeft: "search", ariaLabel: text.searchPlaceholder, onInput: (value) => setFilter("query", value.trim()) });
const gradeSelect = createSelect({ value: state.grade, ariaLabel: text.allGrades, options: [{ value: "", label: text.allGrades }], onChange: (value) => { setFilter("grade", value); refresh(); } });
const statusSelect = createSelect({ value: state.status, ariaLabel: "สถานะ", options: ADMIN_APPLICATION_STATUSES, onChange: (value) => { setFilter("status", value); refresh(); } });
const filterForm = h("form", { class: "admin-filter-bar" }, yearSelect.el, searchInput.el, gradeSelect.el, statusSelect.el, button({ text: text.search, type: "submit" }));
filterForm.addEventListener("submit", (event) => {
  event.preventDefault();
  state.query = searchInput.focusEl.value.trim();
  state.page = 1;
  refresh();
});

if (main) {
  main.classList.add("admin-applications");
  main.append(statsSlot, card({ className: "admin-list-card", children: [filterForm, tableSlot, pagerSlot] }));
  listAdminRounds().then((rounds) => {
    yearSelect.setOptions([{ value: "", label: text.allRounds }, ...rounds.map((round) => ({ value: String(round.year), label: `รอบรับสมัคร ปีการศึกษา ${round.year}` }))]);
    yearSelect.setValue(state.year);
  }).catch(() => {});
  refresh();
}

function syncUrl() {
  const query = new URLSearchParams();
  Object.entries(state).forEach(([key, value]) => value && query.set(key, value));
  history.replaceState(null, "", `${window.location.pathname}?${query}`);
}

function setFilter(key, value) {
  state[key] = value;
  state.page = 1;
}

function statCard(label, value, detail, tone) {
  return card({
    className: "admin-stat-card",
    children: [
      h("span", { class: "admin-stat-card__label" }, label),
      h("strong", { class: `admin-stat-card__value${tone ? ` admin-stat-card__value--${tone}` : ""}` }, value),
      h("span", { class: "admin-stat-card__detail" }, detail),
    ],
  });
}

function statistics(rows) {
  const pending = rows.filter((item) => item.status === "slip-pending");
  const rejected = rows.filter((item) => ["slip-rejected", "contact-school"].includes(item.status));
  return [
    statCard(text.stats[0], rows.length, "ใบสมัครในรอบที่เลือก"),
    statCard(text.stats[1], pending.length, `รวมแนบหลักฐานใหม่ ${pending.filter((item) => item.resubmitted).length} ใบ`, "warning"),
    statCard(text.stats[2], rows.filter((item) => item.status === "submitted").length, "ยังไม่ส่งให้เจ้าหน้าที่ตรวจ", "secondary"),
    statCard(text.stats[3], rows.filter((item) => item.status === "slip-approved").length, "ผู้ปกครองทำมอบตัวได้", "primary"),
    statCard(text.stats[4], rows.filter((item) => item.status === "handover-done").length, "ดำเนินการเสร็จแล้ว", "success"),
    statCard(text.stats[5], rejected.length, `แนบหลักฐานใหม่ได้ ${rows.filter((item) => item.status === "slip-rejected").length} ใบ`, "danger"),
  ];
}

function refresh() {
  syncUrl();
  loadInto(statsSlot, async () => {
    const allForRound = await listAdminApplications({ year: state.year });
    const options = await gradeOptions;
    const grades = new Map(allForRound.filter(adminGradeKey).map((item) => [adminGradeKey(item), adminGrade(item, options)]));
    const sorted = [...grades].sort((a, b) => a[0].localeCompare(b[0], "th"));
    gradeSelect.setOptions([{ value: "", label: text.allGrades }, ...sorted.map(([value, label]) => ({ value, label }))]);
    gradeSelect.setValue(state.grade);
    return statistics(allForRound);
  }, { skeleton: () => h("div", { class: "admin-loading-grid", role: "status" }, Array.from({ length: 6 }, () => skeleton("admin-stat-skeleton")), h("span", { class: "sr-only" }, "กำลังโหลดข้อมูล")) });
  pagerSlot.replaceChildren();
  loadInto(tableSlot, async () => {
    const [filteredRows, options] = await Promise.all([listAdminApplications(state), gradeOptions]);
    const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
    state.page = Math.min(state.page, totalPages);
    syncUrl();
    const rows = filteredRows.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE);
    pagerSlot.replaceChildren(pagination({ current: state.page, total: totalPages, label: "หน้ารายการใบสมัคร", onChange: (page) => { state.page = page; refresh(); } }));
    return table({
      caption: text.title,
      emptyText: text.empty,
      columns: [
        { key: "no", label: COLUMNS[0], render: (row) => h("a", { href: ADMIN_ROUTES.application(row.id), class: "data-table__primary" }, row.no) },
        { key: "name", label: COLUMNS[1], render: adminStudentName },
        { key: "grade", label: COLUMNS[2], render: (row) => adminGrade(row, options) },
        { key: "createdAt", label: COLUMNS[3], render: (row) => formatAdminDateTime(row.createdAt) },
        { key: "status", label: COLUMNS[4], render: (row) => { const status = adminApplicationStatus(row); return badge({ text: status.label, tone: status.tone, style: status.style, dot: false }); } },
        { key: "actions", label: COLUMNS[5], render: (row) => h("div", { class: "data-table__actions" }, button({ text: text.details, variant: "light", size: "sm", href: ADMIN_ROUTES.application(row.id) })) },
      ],
      rows,
    }).el;
  }, { skeleton: () => tableSkeleton(COLUMNS) });
}

async function exportCurrent() {
  const [rows, options] = await Promise.all([listAdminApplications(state), gradeOptions]);
  downloadUtf8Csv(`applications-${state.year || "all"}.csv`, rows.map((application) => ({
    เลขใบสมัคร: application.no,
    ชื่อนักเรียน: adminStudentName(application),
    ระดับชั้น: adminGrade(application, options),
    วันที่สมัคร: formatAdminDateTime(application.createdAt),
    สถานะ: adminApplicationStatus(application).label,
    ...flattenForCsv(application.form),
  })));
}
