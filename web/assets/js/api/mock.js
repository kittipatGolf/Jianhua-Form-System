/**
 * API จำลองบน localStorage (เหมือน src/api/_mock ของระบบเดิม · ชื่อ key เดิม)
 * - ใบสมัคร: "jianhua:mock:applications" · เลขใบสมัคร JH{ปี}-000001 ขึ้นไป แยกตามปี
 * - รอบรับสมัคร: อ่าน "jianhua:local:admission-rounds" (หลังบ้านจำลองเป็นคนเขียน) ไม่มี = ใช้ค่าตั้งต้น
 * - หน่วงเวลา 300–600ms ให้เหมือนเรียก API จริง
 */
import { content } from "../content.js";
import { toApplicationPayload } from "../lib/format.js";
import { clone } from "../lib/object.js";
import { storageGetJSON, storageSet } from "../lib/storage.js";
import { messages } from "../messages.js";
import { ApiError } from "./errors.js";
import { MOCK_FILE_PREFIX, putMockFile, resolveMockFileUrl } from "./mock-files.js";
import { formOptions, homeContent, rounds } from "./mock-data.js";

const DB_KEY = "jianhua:mock:applications";
const ROUNDS_KEY = "jianhua:local:admission-rounds";

const delay = (min = 300, max = 600) =>
  new Promise((resolve) => setTimeout(resolve, min + Math.random() * (max - min)));

const newId = () =>
  crypto?.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

function readApplications() {
  const list = storageGetJSON("local", DB_KEY);
  return Array.isArray(list) ? list : [];
}

function writeApplications(list) {
  if (!storageSet("local", DB_KEY, JSON.stringify(list))) {
    throw new ApiError({ code: "STORAGE", message: messages.apiStorageUnavailable });
  }
}

function nextApplicationNo(list, yearBE) {
  const prefix = `JH${yearBE}-`;
  const max = list
    .filter((a) => a.no.startsWith(prefix))
    .reduce((n, a) => Math.max(n, Number(a.no.slice(prefix.length)) || 0), 0);
  return `${prefix}${String(max + 1).padStart(6, "0")}`;
}

/** รอบรับสมัครทุกปี (ใหม่ → เก่า) */
function readRounds() {
  const stored = storageGetJSON("local", ROUNDS_KEY);
  const valid =
    Array.isArray(stored) && stored.length && stored.every((r) => r?.options && Number.isInteger(r.year));
  const list = valid ? stored : rounds;
  return [...list]
    .sort((a, b) => b.year - a.year)
    .map(({ year, isOpen, openDate, closeDate, pdfUrl, state }) => ({
      year,
      isOpen,
      openDate,
      closeDate,
      pdfUrl,
      state: state ?? (isOpen ? "round-open" : "round-closed"),
    }));
}

export async function getHomeContent() {
  await delay();
  return clone(homeContent);
}

export async function getCurrentRound() {
  await delay();
  const round = readRounds().find((r) => r.year === content.admission.academicYearBE);
  if (!round) throw new ApiError({ code: "NOT_FOUND", message: messages.apiNotFound });
  return round;
}

export async function getRounds() {
  await delay(100, 200);
  return readRounds();
}

export async function getFormOptions() {
  await delay();
  return clone(formOptions);
}

/** ไม่ได้อัปโหลดจริง ใช้ blob: URL ซึ่งใช้ได้เฉพาะแท็บนี้ */
export async function uploadFile(file) {
  await delay();
  const id = newId();
  // เก็บไฟล์ใน IndexedDB (blob: URL ใช้ข้ามหน้าไม่ได้) · เก็บไม่ได้ = อัปโหลดไม่สำเร็จ
  await putMockFile(id, file);
  return { id, name: file.name, size: file.size, mime: file.type, url: `${MOCK_FILE_PREFIX}${id}` };
}

export const resolveFileUrl = (url) => resolveMockFileUrl(url);

export async function submitApplication(form) {
  await delay();
  const year = content.admission.academicYearBE;
  if (!readRounds().find((r) => r.year === year)?.isOpen) {
    throw new ApiError({ code: "ROUND_CLOSED", message: messages.apiRoundClosed });
  }
  const list = readApplications();
  const application = {
    id: newId(),
    no: nextApplicationNo(list, year),
    status: "submitted",
    createdAt: new Date().toISOString(),
    form: toApplicationPayload(clone(form)),
  };
  writeApplications([...list, application]);
  return { id: application.id, no: application.no };
}

export async function getApplication(id) {
  await delay();
  const found = readApplications().find((a) => a.id === id);
  if (!found) throw new ApiError({ code: "NOT_FOUND", message: messages.apiApplicationNotFound });
  return found;
}

function updateApplication(id, patch) {
  const list = readApplications();
  const index = list.findIndex((a) => a.id === id);
  if (index < 0) throw new ApiError({ code: "NOT_FOUND", message: messages.apiApplicationNotFound });
  list[index] = patch(list[index]);
  writeApplications(list);
}

export async function submitSlip(applicationId, slip) {
  await delay();
  updateApplication(applicationId, (a) => ({ ...a, slip, slipAt: new Date().toISOString(), status: "slip-pending" }));
}

export async function submitAgreement(applicationId, agreement) {
  await delay();
  updateApplication(applicationId, (a) => ({ ...a, agreement, agreementAt: new Date().toISOString() }));
}
