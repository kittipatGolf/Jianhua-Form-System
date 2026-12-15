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

const normalizeName = (value) => String(value ?? "").trim().toLocaleLowerCase("th");

/** ค้นด้วยชื่อและนามสกุลนักเรียนแบบตรงค่า หลังตัดช่องว่างและไม่สนตัวพิมพ์ */
export async function findApplications({ firstName, lastName }) {
  await delay();
  const first = normalizeName(firstName);
  const last = normalizeName(lastName);
  return readApplications()
    .filter((application) => {
      const name = application?.form?.student?.name;
      return normalizeName(name?.firstName) === first && normalizeName(name?.lastName) === last;
    })
    .map(clone);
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
  updateApplication(applicationId, (application) => {
    const next = { ...application, slip, slipAt: new Date().toISOString(), status: "slip-pending" };
    delete next.slipReview;
    return next;
  });
}

export async function submitAgreement(applicationId, agreement) {
  await delay();
  updateApplication(applicationId, (a) => ({
    ...a,
    agreement,
    agreementAt: new Date().toISOString(),
    status: "handover-done",
  }));
}

/* ---------- ข้อมูลตัวอย่างหน้าสถานะ (development / mock เท่านั้น) ---------- */

const STATUS_SEED = "status-round2";
const emptyAddress = () => ({ houseNo: "", moo: "", subdistrict: "", district: "", province: "", postcode: "" });
const emptyName = () => ({ prefix: "", prefixOther: "", firstName: "", lastName: "" });
const emptyPerson = () => ({
  name: emptyName(),
  idCard: "",
  idCardFile: null,
  ethnicity: "",
  ethnicityOther: "",
  nationality: "",
  nationalityOther: "",
  religion: "",
  religionOther: "",
  lifeStatus: "",
  lifeStatusOther: "",
  occupation: "",
  annualIncome: "",
  phone: "",
  address: emptyAddress(),
  houseRegFile: null,
  sameAddressAsStudent: false,
});

function statusSeedForm(firstName, lastName) {
  return {
    general: { gradeLevel: "", grade: "", applicationDate: "" },
    student: {
      photo: null,
      name: { prefix: "เด็กชาย", prefixOther: "", firstName, lastName },
      birthDate: "",
      bloodType: "",
      medicalConditions: "",
      idCard: "",
      hasIdCard: "",
      idCardFile: null,
      birthCertFile: null,
      registeredAddress: emptyAddress(),
      houseRegFile: null,
      contactAddress: emptyAddress(),
      contactSameAsRegistered: false,
      ethnicity: "",
      ethnicityOther: "",
      nationality: "",
      nationalityOther: "",
      religion: "",
      religionOther: "",
      hasNameChange: "",
      nameChangeFile: null,
    },
    family: {
      parentsStatus: "",
      father: emptyPerson(),
      mother: emptyPerson(),
      guardian: {
        name: { prefix: "นาย", prefixOther: "", firstName: "ผู้ปกครอง", lastName: "ตัวอย่าง" },
        relation: "",
        relationOther: "",
        phone: "",
      },
    },
    other: { tuitionReimbursement: "", studentType: "" },
  };
}

const STATUS_CASES = [
  { frame: "S21a", firstName: "สมชาย", lastName: "ยังไม่ชำระ", status: "submitted" },
  { frame: "S21b", firstName: "สมหญิง", lastName: "รอตรวจ", status: "slip-pending", slip: true },
  { frame: "S21c", firstName: "สมปอง", lastName: "แนบใหม่", status: "slip-rejected", slip: true },
  { frame: "S21d", firstName: "สมพร", lastName: "ติดต่อโรงเรียน", status: "contact-school", slip: true },
  { frame: "S21e", firstName: "สมหวัง", lastName: "รอมอบตัว", status: "slip-approved", slip: true },
  { frame: "S21f", firstName: "สมบูรณ์", lastName: "มอบตัวแล้ว", status: "handover-done", slip: true, agreement: true },
];

/** เขียนทับเฉพาะ seed ชุดเดิม คืนรายชื่อที่ใช้ค้นหา */
export async function seedStatusApplications() {
  await delay(50, 100);
  const now = Date.now();
  const existing = readApplications().filter((application) => application.seed !== STATUS_SEED);
  const seeded = STATUS_CASES.map((entry, index) => ({
    id: `status-seed-${entry.frame.toLowerCase()}`,
    no: `JH${content.admission.academicYearBE}-9${String(index + 1).padStart(5, "0")}`,
    status: entry.status,
    createdAt: new Date(now - index * 1000).toISOString(),
    seed: STATUS_SEED,
    form: statusSeedForm(entry.firstName, entry.lastName),
    ...(entry.slip
      ? { slip: { id: `status-slip-${index + 1}`, name: "slip-sample.jpg", size: 0, mime: "image/jpeg", url: "" } }
      : {}),
    ...(entry.agreement
      ? { agreement: { guardianName: "ผู้ปกครองตัวอย่าง", signature: null, date: "" } }
      : {}),
  }));
  writeApplications([...existing, ...seeded]);
  return STATUS_CASES.map(({ frame, firstName, lastName }) => ({ frame, firstName, lastName }));
}
