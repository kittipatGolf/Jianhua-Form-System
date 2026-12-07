// TODO(backend): ยืนยัน endpoint และรูปแบบ query กับทีม PHP
// TODO(backend): ตกลงวิธียืนยันตัวตนของ API หลังบ้าน (session อยู่ใน cookie httpOnly ของ Next ไม่ใช่ของ PHP)
//   ทางเลือก: เรียกผ่าน route handler ของ Next ที่แนบ Bearer token ให้ หรือให้ PHP ออก cookie เอง
import type {
  AdminCounts,
  AdminDashboard,
  ApplicationDetail,
  ApplicationFilters,
  ApplicationList,
  ApplicationRow,
} from "@/types/admin";
import { request } from "./client";

/** ตัวกรอง → query string (ข้ามค่าว่าง) */
function toQuery(filters: ApplicationFilters): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  return params.toString();
}

export const getAdminCounts = (yearBE: number) => request<AdminCounts>(`/admin/counts?year=${yearBE}`);

export const getDashboard = (yearBE: number) => request<AdminDashboard>(`/admin/dashboard?year=${yearBE}`);

export const listApplications = (filters: ApplicationFilters) =>
  request<ApplicationList>(`/admin/applications?${toQuery(filters)}`);

export const exportApplications = (filters: ApplicationFilters) =>
  request<ApplicationRow[]>(`/admin/applications/export?${toQuery(filters)}`);

export const getApplicationDetail = (id: string) =>
  request<ApplicationDetail>(`/admin/applications/${encodeURIComponent(id)}`);
