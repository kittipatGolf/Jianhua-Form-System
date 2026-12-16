/**
 * ฟังก์ชันที่หน้าเว็บเรียก: import จาก "api/index.js" เท่านั้น ห้าม import mock.js / http.js โดยตรง
 * สลับข้อมูลจำลอง / backend จริงที่ config.js (USE_MOCK)
 */
import { USE_MOCK } from "../config.js";
import { normalizeFormSchema } from "../form-engine/schema.js";
import * as http from "./http.js";
import * as mock from "./mock.js";
import * as adminHttp from "./admin-http.js";
import * as adminMock from "./admin-mock.js";

// ฟอร์มที่ได้จาก API แปลงเป็นรูปแบบล่าสุดเสมอ (Section ใช้ items รายการเดียว · ดู form-engine/schema.js)
const impl = USE_MOCK ? mock : http;
const adminImpl = USE_MOCK ? adminMock : adminHttp;

/** เนื้อหาหน้าแรก (S01) */
export const getHomeContent = () => impl.getHomeContent();
/** รอบรับสมัครปีปัจจุบัน (ตาม content.admission.academicYearBE) */
export const getCurrentRound = () => impl.getCurrentRound();
/** รอบรับสมัครทุกปี (ใหม่ → เก่า) */
export const getRounds = () => impl.getRounds();
/** ตัวเลือกของฟอร์มสมัคร */
export const getFormOptions = () => impl.getFormOptions();
/** ฟอร์มสมัคร (schema) ที่เผยแพร่แล้วของรอบที่เปิดอยู่ · ใช้เมื่อ USE_FORM_SCHEMA = true */
export const getApplicationForm = () => impl.getApplicationForm().then(normalizeFormSchema);
/** อัปโหลดไฟล์ 1 ไฟล์ คืน FileRef {id, name, size, mime, url} */
export const uploadFile = (file) => impl.uploadFile(file);
/** ส่งใบสมัคร คืน { id, no } เช่น no = "JH2570-000123" */
/** url ของไฟล์ที่อัปโหลดแล้ว → url ที่เปิดในหน้านี้ได้ (mock: ไฟล์จาก IndexedDB) */
export const resolveFileUrl = (url) => impl.resolveFileUrl(url);

export const submitApplication = (form) => impl.submitApplication(form);
export const getApplication = (id) => impl.getApplication(id);
/** ค้นหาใบสมัครด้วยชื่อ-นามสกุลนักเรียน คืน Application[] (อาจว่าง) */
export const findApplications = ({ firstName, lastName }) => impl.findApplications({ firstName, lastName });
/** ส่งสลิปโอนเงิน (สถานะใบสมัครเป็น slip-pending) */
export const submitSlip = (applicationId, slip) => impl.submitSlip(applicationId, slip);
/** ส่งแบบฟอร์มมอบตัว { guardianName, signature, date } */
export const submitAgreement = (applicationId, agreement) => impl.submitAgreement(applicationId, agreement);

/** ข้อมูลตัวอย่าง S21a–f สำหรับพัฒนาเท่านั้น (เรียกได้เมื่อ USE_MOCK = true) */
export const seedStatusApplications = () => {
  if (!USE_MOCK) throw new Error("seedStatusApplications ใช้ได้เฉพาะโหมด mock");
  return mock.seedStatusApplications();
};

export const adminLogin = (credentials) => adminImpl.adminLogin(credentials);
export const adminLogout = () => adminImpl.adminLogout();
export const getAdminSession = () => adminImpl.getAdminSession();
export const updateAdminProfile = (profile) => adminImpl.updateAdminProfile(profile);
export const changeAdminPassword = (payload) => adminImpl.changeAdminPassword(payload);
export const listAdminApplications = (filters) => adminImpl.listAdminApplications(filters);
export const getAdminApplication = (id) => adminImpl.getAdminApplication(id);
export const reviewAdminApplication = (id, review) => adminImpl.reviewAdminApplication(id, review);
export const listAdminRounds = () => adminImpl.listAdminRounds();
export const getAdminRound = (year) => adminImpl.getAdminRound(year);
export const createAdminRound = (round) => adminImpl.createAdminRound(round);
export const updateAdminRound = (year, round) => adminImpl.updateAdminRound(year, round);
export const listAdminForms = () => adminImpl.listAdminForms().then((forms) => forms.map(normalizeFormSchema));
export const getAdminForm = (id) => adminImpl.getAdminForm(id).then(normalizeFormSchema);
export const createAdminForm = (form) => adminImpl.createAdminForm(form).then(normalizeFormSchema);
export const updateAdminForm = (id, form) => adminImpl.updateAdminForm(id, form).then(normalizeFormSchema);
export const publishAdminForm = (id) => adminImpl.publishAdminForm(id);
export const copyAdminForm = (id, payload) => adminImpl.copyAdminForm(id, payload).then(normalizeFormSchema);
export const deleteAdminForm = (id) => adminImpl.deleteAdminForm(id);
export const getAdminHomeContent = () => adminImpl.getAdminHomeContent();
export const updateAdminHomeContent = (value) => adminImpl.updateAdminHomeContent(value);
export const listAdminUsers = () => adminImpl.listAdminUsers();
export const createAdminUser = (user) => adminImpl.createAdminUser(user);
export const updateAdminUser = (id, user) => adminImpl.updateAdminUser(id, user);
export const deleteAdminUser = (id) => adminImpl.deleteAdminUser(id);
export const seedCmsData = () => adminImpl.seedCmsData();

export { ApiError, errorMessage, isApiError } from "./errors.js";
