/**
 * ข้อมูลหลังบ้าน (mock): อ่านใบสมัครที่ผู้ปกครองส่งใน localStorage ของเบราว์เซอร์นี้ (แต่ละเครื่องเห็นข้อมูลของตัวเอง)
 */
import { toApplicationRow } from "@/lib/admin/application-row";
import { awaitsHandover } from "@/lib/admin/handover";
import { messages } from "@/lib/validation/messages";
import { delay, readApplications } from "@/mock/db";
import type {
  AdminCounts,
  AdminDashboard,
  ApplicationDetail,
  ApplicationFilters,
  ApplicationList,
  ApplicationRow,
  DateRangeFilter,
} from "@/types/admin";
import type { Application, GradeLevel } from "@/types/application";
import { readLocalRounds } from "../admin/rounds.local";
import { ApiError } from "../errors";

const DAY = 86_400_000;
const DEFAULT_PAGE_SIZE = 20;
const LEVEL_ORDER: GradeLevel[] = ["pre-kindergarten", "kindergarten", "primary", "secondary"];

/** ใบสมัครทั้งหมดของปี (ใหม่ → เก่า) */
function applicationsOf(yearBE: number): Application[] {
  const prefix = `JH${yearBE}-`;
  return readApplications()
    .filter((a) => a.no.startsWith(prefix))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

const countBy = (list: Application[], status: Application["status"]) => list.filter((a) => a.status === status).length;

/** ตัวเลขบนเมนู Sidebar */
export async function getAdminCounts(yearBE: number): Promise<AdminCounts> {
  await delay(100, 200);
  const list = applicationsOf(yearBE);
  return { slipPending: countBy(list, "slip-pending"), handoverPending: list.filter(awaitsHandover).length };
}

export async function getDashboard(yearBE: number): Promise<AdminDashboard> {
  await delay();
  const list = applicationsOf(yearBE);
  const now = Date.now();
  const pendingSlipTimes = list
    .filter((a) => a.status === "slip-pending")
    .map((a) => a.slipAt ?? a.createdAt)
    .sort();

  const grades = new Map<string, { gradeLevel: GradeLevel; grade: string; count: number }>();
  for (const a of list) {
    const { gradeLevel, grade } = a.form.general;
    if (!gradeLevel) continue;
    const key = `${gradeLevel}|${grade}`;
    const entry = grades.get(key) ?? { gradeLevel, grade, count: 0 };
    entry.count++;
    grades.set(key, entry);
  }
  const byGrade = [...grades.values()].sort(
    (a, b) =>
      LEVEL_ORDER.indexOf(a.gradeLevel) - LEVEL_ORDER.indexOf(b.gradeLevel) ||
      a.grade.localeCompare(b.grade, "th", { numeric: true }),
  );

  const round = readLocalRounds().find((r) => r.year === yearBE);
  return {
    year: yearBE,
    round: round ? { ...round } : null,
    total: list.length,
    newLast7Days: list.filter((a) => now - new Date(a.createdAt).getTime() <= 7 * DAY).length,
    slipPending: pendingSlipTimes.length,
    oldestSlipPendingAt: pendingSlipTimes[0] ?? null,
    slipRejected: countBy(list, "slip-rejected"),
    handoverPending: list.filter(awaitsHandover).length,
    handoverDone: countBy(list, "handover-done"),
    byGrade,
    recent: list.slice(0, 5).map(toApplicationRow),
  };
}

/** เริ่มของช่วงวันที่ (เวลาเครื่อง): วันนี้ = ตั้งแต่เที่ยงคืน · 7d / 30d = นับรวมวันนี้ */
function rangeStart(range: DateRangeFilter, now = new Date()): number {
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const days = { today: 0, "7d": 6, "30d": 29 }[range];
  return midnight - days * DAY;
}

function matchesQuery(row: ApplicationRow, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const name = `${row.studentName.firstName} ${row.studentName.lastName}`.toLowerCase();
  const digits = q.replace(/[\s-]/g, "");
  return (
    row.no.toLowerCase().includes(q) ||
    name.includes(q) ||
    (/^\d+$/.test(digits) && row.idCard.includes(digits))
  );
}

function filterRows(filters: ApplicationFilters): ApplicationRow[] {
  const from = filters.date ? rangeStart(filters.date) : null;
  return applicationsOf(filters.year)
    .map(toApplicationRow)
    .filter(
      (row) =>
        (!filters.status || row.status === filters.status) &&
        (!filters.level || row.gradeLevel === filters.level) &&
        (from === null || new Date(row.createdAt).getTime() >= from) &&
        matchesQuery(row, filters.q ?? ""),
    );
}

export async function listApplications(filters: ApplicationFilters): Promise<ApplicationList> {
  await delay();
  const rows = filterRows(filters);
  const pageSize = filters.pageSize ?? DEFAULT_PAGE_SIZE;
  const lastPage = Math.max(1, Math.ceil(rows.length / pageSize));
  const page = Math.min(Math.max(1, filters.page ?? 1), lastPage);
  return { items: rows.slice((page - 1) * pageSize, page * pageSize), total: rows.length, page, pageSize };
}

/** ทุกแถวที่ตรงตัวกรอง (ไม่แบ่งหน้า) สำหรับดาวน์โหลดไฟล์ */
export async function exportApplications(filters: ApplicationFilters): Promise<ApplicationRow[]> {
  await delay();
  return filterRows(filters);
}

export async function getApplicationDetail(id: string): Promise<ApplicationDetail> {
  await delay();
  const found = readApplications().find((a) => a.id === id);
  if (!found) throw new ApiError({ code: "NOT_FOUND", message: messages.apiApplicationNotFound });
  return found;
}
