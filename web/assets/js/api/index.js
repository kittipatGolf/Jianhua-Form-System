/**
 * ฟังก์ชันที่หน้าเว็บเรียก: import จาก "api/index.js" เท่านั้น ห้าม import mock.js / http.js โดยตรง
 * สลับข้อมูลจำลอง / backend จริงที่ config.js (USE_MOCK)
 */
import { USE_MOCK } from "../config.js";
import * as http from "./http.js";
import * as mock from "./mock.js";

const impl = USE_MOCK ? mock : http;

/** เนื้อหาหน้าแรก (S01) */
export const getHomeContent = () => impl.getHomeContent();
/** รอบรับสมัครปีปัจจุบัน (ตาม content.admission.academicYearBE) */
export const getCurrentRound = () => impl.getCurrentRound();
/** รอบรับสมัครทุกปี (ใหม่ → เก่า) */
export const getRounds = () => impl.getRounds();
/** ตัวเลือกของฟอร์มสมัคร */
export const getFormOptions = () => impl.getFormOptions();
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

export { ApiError, errorMessage, isApiError } from "./errors.js";
