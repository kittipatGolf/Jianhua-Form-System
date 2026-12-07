/** ตัวกรองของ A03 ใน URL (?q=&status=&level=&date=&page=) · กด Back แล้วกลับมาที่เดิม */
import type { ApplicationFilters, DateRangeFilter } from "@/types/admin";
import type { ApplicationStatus, GradeLevel } from "@/types/application";
import { ADMIN_ROUTES } from "@/lib/admin/routes";

export const APPLICATION_STATUSES: readonly ApplicationStatus[] = [
  "submitted",
  "slip-pending",
  "slip-approved",
  "slip-rejected",
  "handover-done",
];
export const GRADE_LEVELS: readonly GradeLevel[] = ["pre-kindergarten", "kindergarten", "primary", "secondary"];
export const DATE_RANGES: readonly DateRangeFilter[] = ["today", "7d", "30d"];

/** ตัวกรองที่อยู่ใน URL (ไม่รวมปี: ปีมาจากตัวเลือกใน TopBar) */
export type ListQuery = {
  q: string;
  status: ApplicationStatus | "";
  level: GradeLevel | "";
  date: DateRangeFilter | "";
  page: number;
};

const oneOf = <T extends string>(list: readonly T[], value: string | null): T | "" =>
  list.includes(value as T) ? (value as T) : "";

/** อ่านจาก URL · ค่าที่ไม่รู้จักถูกข้าม */
export function parseListQuery(params: URLSearchParams): ListQuery {
  const page = Number(params.get("page"));
  return {
    q: params.get("q") ?? "",
    status: oneOf(APPLICATION_STATUSES, params.get("status")),
    level: oneOf(GRADE_LEVELS, params.get("level")),
    date: oneOf(DATE_RANGES, params.get("date")),
    page: Number.isInteger(page) && page > 1 ? page : 1,
  };
}

/** URL ของหน้ารายการตามตัวกรอง (ค่าว่าง / หน้า 1 ไม่ใส่) */
export function listHref(query: Partial<ListQuery>): string {
  const params = new URLSearchParams();
  if (query.q?.trim()) params.set("q", query.q.trim());
  if (query.status) params.set("status", query.status);
  if (query.level) params.set("level", query.level);
  if (query.date) params.set("date", query.date);
  if (query.page && query.page > 1) params.set("page", String(query.page));
  const qs = params.toString();
  return qs ? `${ADMIN_ROUTES.applications}?${qs}` : ADMIN_ROUTES.applications;
}

export function toFilters(year: number, query: ListQuery): ApplicationFilters {
  return {
    year,
    q: query.q.trim() || undefined,
    status: query.status || undefined,
    level: query.level || undefined,
    date: query.date || undefined,
    page: query.page,
  };
}

export const hasActiveFilters = (query: ListQuery) => Boolean(query.q.trim() || query.status || query.level || query.date);
