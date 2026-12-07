// ฟังก์ชันที่หน้าเว็บเรียก: import จาก "@/api" เท่านั้น ห้าม import src/mock หรือ _mock/_http โดยตรง
// (route handler ฝั่ง server ใช้ "@/api/server")
export {
  completeHandover,
  createAdminFormVersion,
  createAdminRound,
  exportApplications,
  getAdminCounts,
  getAdminForm,
  getAdminRound,
  getApplicationDetail,
  getDashboard,
  listAdminRounds,
  listAdminInvitations,
  listApplications,
  listHandoverQueue,
  listSlipQueue,
  reviewSlip,
  saveAdminForm,
  saveAdminInvitation,
  saveAdminRound,
} from "./admin";
export { submitAgreement } from "./agreement";
export { getApplication, submitApplication, uploadFile } from "./applications";
export { getDemoAccounts, getMe, login, logout } from "./auth";
export { getCurrentRound, getHomeContent, getRounds } from "./content";
export { ApiError, errorMessage, isApiError, type ApiErrorCode } from "./errors";
export { getFormOptions } from "./options";
export { submitSlip } from "./payment";
