/** ข้อมูลของหลังบ้าน (CMS) แยกจาก api ฝั่งผู้ปกครอง */
import type { ApplicationFilters } from "@/types/admin";
import * as http from "../_http/admin";
import * as mock from "../_mock/admin";
import { USE_MOCK } from "../config";

// จุดเชื่อม A05: สลับสองฟังก์ชันนี้ไปตัวเชื่อม PHP ได้เมื่อมีสัญญา API
export { listSlipQueue, reviewSlip } from "./slips.local";
export { completeHandover, listHandoverQueue } from "./handover.local";
export {
  createAdminFormVersion, createAdminRound, getAdminForm, getAdminRound, listAdminRounds, saveAdminForm, saveAdminRound,
} from "./rounds.local";
export { listAdminInvitations, saveAdminInvitation } from "./users.local";

const impl = USE_MOCK ? mock : http;

/** ตัวเลขบนเมนู Sidebar ของปีการศึกษานั้น: สลิปรอตรวจ · รอรับมอบตัว */
export const getAdminCounts = (yearBE: number) => impl.getAdminCounts(yearBE);
/** A02 ภาพรวมของปีการศึกษา */
export const getDashboard = (yearBE: number) => impl.getDashboard(yearBE);
/** A03 รายการใบสมัคร (ค้นหา · กรอง · แบ่งหน้าละ 20) */
export const listApplications = (filters: ApplicationFilters) => impl.listApplications(filters);
/** ทุกแถวที่ตรงตัวกรอง (ไม่แบ่งหน้า) สำหรับดาวน์โหลดไฟล์ */
export const exportApplications = (filters: ApplicationFilters) => impl.exportApplications(filters);
/** A04 รายละเอียดใบสมัคร · ไม่พบ = ApiError NOT_FOUND */
export const getApplicationDetail = (id: string) => impl.getApplicationDetail(id);
