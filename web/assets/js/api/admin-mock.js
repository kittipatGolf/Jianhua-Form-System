import { content } from "../content.js";
import { clone } from "../lib/object.js";
import { createDefaultApplicationSchema, validateFormSchema } from "../form-engine/schema.js";
import { storageGetJSON, storageRemove, storageSet } from "../lib/storage.js";
import { messages } from "../messages.js";
import { ApiError } from "./errors.js";
import { adminAccounts, homeContent } from "./mock-data.js";

export const ADMIN_SESSION_KEY = "jianhua:admin:session";
export const APPLICATIONS_KEY = "jianhua:mock:applications";
export const ROUNDS_KEY = "jianhua:local:admission-rounds";
export const FORMS_KEY = "jianhua:mock:admin:forms";
export const USERS_KEY = "jianhua:mock:admin:users";
export const HOME_CONTENT_KEY = "jianhua:mock:home-content";

const CMS_SEED = "cms-all";
const uid = (prefix) => `${prefix}-${crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`}`;
const read = (key, fallback = []) => {
  const value = storageGetJSON("local", key);
  return value ?? clone(fallback);
};
const write = (key, value) => {
  if (!storageSet("local", key, JSON.stringify(value))) {
    throw new ApiError({ code: "STORAGE", message: messages.apiStorageUnavailable });
  }
  return value;
};
const currentUser = () => storageGetJSON("session", ADMIN_SESSION_KEY);
const requireSession = () => {
  const session = currentUser();
  if (!session) throw new ApiError({ code: "UNAUTHORIZED", message: "กรุณาเข้าสู่ระบบ", status: 401 });
  return session;
};

const name = (index) => ({
  prefix: index % 2 ? "เด็กหญิง" : "เด็กชาย",
  prefixOther: "",
  firstName: ["ณิชาภัทร", "ภูมิภัทร", "ปิยณัศ", "วรเมธ", "กานต์ธิดา", "ธนกร"][index % 6],
  lastName: ["มั่นคง", "ทองดี", "รุ่งเรือง", "ชัยมงคล", "ศรีสุข"][index % 5],
});
const address = () => ({ houseNo: "99", moo: "1", subdistrict: "ในเมือง", district: "เมือง", province: "กาฬสินธุ์", postcode: "46000" });
const person = (seedName, phone = "0812345678") => ({
  name: seedName,
  idCard: "1101700203451",
  idCardFile: null,
  ethnicity: "ไทย",
  ethnicityOther: "",
  nationality: "ไทย",
  nationalityOther: "",
  religion: "พุทธ",
  religionOther: "",
  lifeStatus: "alive",
  lifeStatusOther: "",
  occupation: "ค้าขาย",
  annualIncome: "100k-300k",
  phone,
  address: address(),
  houseRegFile: null,
  sameAddressAsStudent: false,
});
const applicationForm = (index) => {
  const studentName = name(index);
  return {
    general: { gradeLevel: ["kindergarten", "primary", "secondary"][index % 3], grade: ["อ.1", "ป.1", "ม.1"][index % 3], applicationDate: "2026-12-03" },
    student: {
      photo: null,
      name: studentName,
      birthDate: "2018-03-12",
      bloodType: "O",
      medicalConditions: "",
      idCard: "1101700203451",
      hasIdCard: "yes",
      idCardFile: null,
      birthCertFile: null,
      registeredAddress: address(),
      houseRegFile: null,
      contactAddress: address(),
      contactSameAsRegistered: true,
      ethnicity: "ไทย",
      ethnicityOther: "",
      nationality: "ไทย",
      nationalityOther: "",
      religion: "พุทธ",
      religionOther: "",
      hasNameChange: "no",
      nameChangeFile: null,
    },
    family: {
      parentsStatus: "together",
      father: person({ prefix: "นาย", prefixOther: "", firstName: "สมศักดิ์", lastName: studentName.lastName }),
      mother: person({ prefix: "นาง", prefixOther: "", firstName: "สมหญิง", lastName: studentName.lastName }),
      guardian: { name: { prefix: "นาย", prefixOther: "", firstName: "สมศักดิ์", lastName: studentName.lastName }, relation: "father", relationOther: "", phone: "0812345678" },
    },
    other: { tuitionReimbursement: "no", studentType: "day" },
  };
};

const seedForms = () => [
  ["form-2571", "ฟอร์มรับสมัคร 2571", "draft", 2571],
  ["form-2570", "ฟอร์มรับสมัคร 2570", "locked", 2570],
  ["form-2569", "ฟอร์มรับสมัคร 2569", "locked", 2569],
  ["form-extra", "ฟอร์มรอบเพิ่มเติม", "draft", null],
].map(([id, formName, status, year]) => ({ ...createDefaultApplicationSchema({ id, name: formName, status, year }), seed: CMS_SEED }));

const seedRounds = () => [
  { year: 2571, isOpen: false, state: "draft", openDate: "2027-12-01", closeDate: "2028-01-31", formId: "form-2571", fee: 100, bank: "ธนาคารกรุงไทย", accountNo: "2001815280", accountName: "โรงเรียนเจี้ยนหัว", refundText: "เมื่อชำระแล้วไม่จ่ายคืนทุกกรณี", qrSrc: "/images/qr-sample.svg", grades: ["อ.1", "อ.2", "อ.3", "ป.1", "ป.2", "ป.3", "ป.4", "ป.5", "ป.6", "ม.1", "ม.2", "ม.3", "ม.4", "ม.5", "ม.6"], documents: ["ไฟล์รูปชุดนักเรียนขนาด 1 นิ้ว 1 รูป", "ไฟล์สำเนาสูติบัตรนักเรียน 1 ฉบับ"], seed: CMS_SEED },
  { year: 2570, isOpen: true, state: "round-open", openDate: "2026-12-01", closeDate: "2027-01-31", formId: "form-2570", fee: content.admission.fee, bank: "ธนาคารกรุงไทย", accountNo: "2001815280", accountName: "โรงเรียนเจี้ยนหัว", refundText: "เมื่อชำระแล้วไม่จ่ายคืนทุกกรณี", qrSrc: "/images/qr-sample.svg", grades: ["อ.1", "อ.2", "อ.3", "ป.1", "ป.2", "ป.3", "ป.4", "ป.5", "ป.6", "ม.1", "ม.2", "ม.3", "ม.4", "ม.5", "ม.6"], documents: [], seed: CMS_SEED },
  { year: 2569, isOpen: false, state: "round-closed", openDate: "2025-12-01", closeDate: "2026-01-31", formId: "form-2569", fee: 100, bank: "ธนาคารกรุงไทย", accountNo: "2001815280", accountName: "โรงเรียนเจี้ยนหัว", refundText: "เมื่อชำระแล้วไม่จ่ายคืนทุกกรณี", qrSrc: "", grades: ["อ.1", "ป.1", "ม.1"], documents: [], seed: CMS_SEED },
];

export async function seedCmsData() {
  const statuses = ["submitted", "slip-pending", "slip-pending", "slip-approved", "handover-done", "slip-rejected", "contact-school"];
  const existingApplications = read(APPLICATIONS_KEY).filter((item) => item.seed !== CMS_SEED);
  const now = Date.now();
  const seededApplications = Array.from({ length: 28 }, (_, index) => {
    const status = statuses[index % statuses.length];
    const submittedAt = new Date(now - index * 60 * 60 * 1000).toISOString();
    const hasSlip = status !== "submitted";
    const reviewReason = status === "slip-rejected" ? "slip" : status === "contact-school" ? (index % 2 ? "qualification" : "other") : null;
    return {
      id: `cms-seed-${index + 1}`,
      no: `JH2570-${String(index + 101).padStart(6, "0")}`,
      status,
      resubmitted: status === "slip-pending" && index % statuses.length === 2,
      createdAt: submittedAt,
      formId: "form-2570",
      roundYear: 2570,
      form: applicationForm(index),
      ...(hasSlip ? { slip: { id: `cms-slip-${index + 1}`, name: "หลักฐานการชำระเงิน.jpg", size: 0, mime: "image/jpeg", url: "" }, slipAt: submittedAt } : {}),
      ...(reviewReason ? { review: { reason: reviewReason, note: "ข้อมูลตัวอย่างสำหรับตรวจหน้าจอ", by: "admin user", at: submittedAt } } : {}),
      history: [
        { type: "submitted", at: submittedAt, by: "ผู้ปกครอง", note: "ส่งใบสมัครแล้ว" },
        ...(hasSlip ? [{ type: "slip-submitted", at: submittedAt, by: "ผู้ปกครอง", note: "แนบหลักฐานการชำระเงินแล้ว" }] : []),
      ],
      seed: CMS_SEED,
    };
  });
  write(APPLICATIONS_KEY, [...existingApplications, ...seededApplications]);
  write(ROUNDS_KEY, seedRounds());
  write(FORMS_KEY, seedForms());
  // บัญชีตั้งต้นกลับเป็นค่าใน mock-data ทุกครั้งที่ seed (ผู้ใช้ที่เพิ่มเองยังอยู่)
  const seedIds = new Set(adminAccounts.map((user) => user.id));
  write(USERS_KEY, [...clone(adminAccounts), ...(storageGetJSON("local", USERS_KEY) || []).filter((user) => !seedIds.has(user.id))]);
  if (!storageGetJSON("local", HOME_CONTENT_KEY)) write(HOME_CONTENT_KEY, homeContent);
  return { applications: seededApplications.length, rounds: 3, forms: 4 };
}

export async function adminLogin({ username, password }) {
  const users = read(USERS_KEY, adminAccounts);
  const account = users.find((user) => user.username === String(username).trim() && user.password === password && user.active !== false);
  if (!account) throw new ApiError({ code: "UNAUTHORIZED", message: "ชื่อเข้าใช้งานหรือรหัสผ่านไม่ถูกต้อง", status: 401 });
  const { password: _password, ...safe } = account;
  const session = { ...safe, loggedInAt: new Date().toISOString() };
  storageSet("session", ADMIN_SESSION_KEY, JSON.stringify(session));
  return session;
}
export async function adminLogout() { storageRemove("session", ADMIN_SESSION_KEY); }
export async function getAdminSession() { return currentUser(); }
export async function updateAdminProfile(profile) {
  const session = requireSession();
  const users = read(USERS_KEY, adminAccounts);
  const index = users.findIndex((user) => user.id === session.id);
  users[index] = { ...users[index], displayName: String(profile.displayName || users[index].displayName).trim() };
  write(USERS_KEY, users);
  const next = { ...session, displayName: users[index].displayName };
  storageSet("session", ADMIN_SESSION_KEY, JSON.stringify(next));
  return next;
}
export async function changeAdminPassword({ currentPassword, newPassword }) {
  const session = requireSession();
  const users = read(USERS_KEY, adminAccounts);
  const index = users.findIndex((user) => user.id === session.id);
  if (users[index]?.password !== currentPassword) throw new ApiError({ code: "VALIDATION", message: "รหัสผ่านปัจจุบันไม่ถูกต้อง", status: 422 });
  users[index].password = newPassword;
  write(USERS_KEY, users);
  return true;
}

export async function listAdminApplications(filters = {}) {
  requireSession();
  const query = String(filters.query || "").trim().toLocaleLowerCase("th");
  const rows = read(APPLICATIONS_KEY).filter((item) => {
    const student = item.form?.student?.name || {};
    const fullName = `${student.prefix || ""} ${student.firstName || ""} ${student.lastName || ""}`.toLocaleLowerCase("th");
    const grade = item.form?.general?.grade || item.form?.general?.gradeLevel || "";
    const statusKey = item.resubmitted && item.status === "slip-pending" ? "slip-resubmitted" : item.status;
    return (!filters.year || Number(filters.year) === Number(item.roundYear || content.admission.academicYearBE))
      && (!filters.grade || grade === filters.grade)
      && (!filters.status || statusKey === filters.status)
      && (!query || fullName.includes(query) || String(item.no).toLocaleLowerCase("th").includes(query));
  }).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  return rows.map(clone);
}
export async function getAdminApplication(id) { requireSession(); const item = read(APPLICATIONS_KEY).find((entry) => entry.id === id); if (!item) throw new ApiError({ code: "NOT_FOUND", message: messages.apiApplicationNotFound, status: 404 }); return clone(item); }
export async function reviewAdminApplication(id, review) {
  const session = requireSession();
  const list = read(APPLICATIONS_KEY);
  const index = list.findIndex((item) => item.id === id);
  if (index < 0) throw new ApiError({ code: "NOT_FOUND", message: messages.apiApplicationNotFound, status: 404 });
  if (list[index].status !== "slip-pending") throw new ApiError({ code: "VALIDATION", message: "สถานะนี้ไม่สามารถบันทึกผลตรวจได้", status: 422 });
  const at = new Date().toISOString();
  const passed = review.result === "passed";
  const reason = review.reason || "other";
  list[index] = {
    ...list[index],
    status: passed ? "slip-approved" : reason === "slip" ? "slip-rejected" : "contact-school",
    resubmitted: false,
    review: { reason: passed ? "passed" : reason, note: review.note || "", by: session.displayName, at },
    history: [...(list[index].history || []), { type: passed ? "review-passed" : "review-rejected", at, by: session.displayName, note: review.note || reason }],
  };
  write(APPLICATIONS_KEY, list);
  return clone(list[index]);
}

export async function listAdminRounds() { requireSession(); return read(ROUNDS_KEY, seedRounds()).sort((a, b) => b.year - a.year).map(clone); }
export async function getAdminRound(year) { requireSession(); const item = read(ROUNDS_KEY, seedRounds()).find((round) => Number(round.year) === Number(year)); if (!item) throw new ApiError({ code: "NOT_FOUND", message: "ไม่พบรอบรับสมัคร", status: 404 }); return clone(item); }
export async function createAdminRound(round) { requireSession(); const list = read(ROUNDS_KEY, seedRounds()); if (list.some((item) => Number(item.year) === Number(round.year))) throw new ApiError({ code: "VALIDATION", message: "ปีการศึกษานี้มีอยู่แล้ว", status: 422 }); const next = { ...round, year: Number(round.year), isOpen: false, state: "draft", updatedAt: new Date().toISOString() }; write(ROUNDS_KEY, [...list, next]); return clone(next); }
export async function updateAdminRound(year, round) { requireSession(); const list = read(ROUNDS_KEY, seedRounds()); const index = list.findIndex((item) => Number(item.year) === Number(year)); if (index < 0) throw new ApiError({ code: "NOT_FOUND", message: "ไม่พบรอบรับสมัคร", status: 404 }); if (round.isOpen) list.forEach((item, itemIndex) => { if (itemIndex !== index) { item.isOpen = false; if (item.state === "round-open") item.state = "round-closed"; } }); list[index] = { ...list[index], ...round, year: Number(year), state: round.isOpen ? "round-open" : round.state || "draft", updatedAt: new Date().toISOString() }; write(ROUNDS_KEY, list); return clone(list[index]); }

export async function listAdminForms() { requireSession(); return read(FORMS_KEY, seedForms()).map(clone); }
export async function getAdminForm(id) { requireSession(); const item = read(FORMS_KEY, seedForms()).find((form) => form.id === id); if (!item) throw new ApiError({ code: "NOT_FOUND", message: "ไม่พบฟอร์ม", status: 404 }); return clone(item); }
export async function createAdminForm(form) { requireSession(); const list = read(FORMS_KEY, seedForms()); const base = createDefaultApplicationSchema({ id: uid("form"), name: form.name, status: "draft", year: form.year ?? null }); const next = { ...base, ...clone(form), id: base.id, status: "draft", version: 1, updatedAt: new Date().toISOString(), conditions: form.conditions || [] }; const result = validateFormSchema(next); if (!result.valid) throw new ApiError({ code: "VALIDATION", message: result.errors[0], status: 422 }); write(FORMS_KEY, [...list, next]); return clone(next); }
export async function updateAdminForm(id, form) { requireSession(); const list = read(FORMS_KEY, seedForms()); const index = list.findIndex((item) => item.id === id); if (index < 0) throw new ApiError({ code: "NOT_FOUND", message: "ไม่พบฟอร์ม", status: 404 }); if (list[index].status === "locked") throw new ApiError({ code: "VALIDATION", message: "ฟอร์มนี้ถูกล็อกเพราะมีผู้สมัครแล้ว", status: 422 }); const next = { ...list[index], ...clone(form), id, updatedAt: new Date().toISOString() }; const result = validateFormSchema(next); if (!result.valid) throw new ApiError({ code: "VALIDATION", message: result.errors[0], status: 422 }); list[index] = next; write(FORMS_KEY, list); return clone(list[index]); }
export async function publishAdminForm(id) { const form = await getAdminForm(id); return updateAdminForm(id, { ...form, status: "published", version: (form.version || 0) + 1, publishedAt: new Date().toISOString() }); }
export async function copyAdminForm(id, { name: copyName } = {}) { const source = await getAdminForm(id); const copy = { ...clone(source), id: uid("form"), name: copyName || `${source.name} (สำเนา)`, status: "draft", year: null, version: 1, updatedAt: new Date().toISOString(), publishedAt: undefined }; const list = read(FORMS_KEY, seedForms()); write(FORMS_KEY, [...list, copy]); return copy; }
export async function deleteAdminForm(id) { requireSession(); const rounds = read(ROUNDS_KEY, seedRounds()); if (rounds.some((round) => round.formId === id)) throw new ApiError({ code: "VALIDATION", message: "ลบฟอร์มที่ถูกใช้ในรอบไม่ได้", status: 422 }); const list = read(FORMS_KEY, seedForms()); write(FORMS_KEY, list.filter((form) => form.id !== id)); }

export async function getAdminHomeContent() { requireSession(); return clone(read(HOME_CONTENT_KEY, homeContent)); }
export async function updateAdminHomeContent(value) { requireSession(); write(HOME_CONTENT_KEY, clone(value)); return clone(value); }
export async function listAdminUsers() { requireSession(); return read(USERS_KEY, adminAccounts).map(({ password: _password, ...user }) => clone(user)); }
export async function createAdminUser(user) { requireSession(); const users = read(USERS_KEY, adminAccounts); if (users.some((item) => item.username === user.username)) throw new ApiError({ code: "VALIDATION", message: "ชื่อเข้าใช้งานนี้มีอยู่แล้ว", status: 422 }); const next = { id: uid("admin"), role: "เจ้าหน้าที่", active: true, password: "1234", ...user }; write(USERS_KEY, [...users, next]); const { password: _password, ...safe } = next; return safe; }
export async function updateAdminUser(id, user) { requireSession(); const users = read(USERS_KEY, adminAccounts); const index = users.findIndex((item) => item.id === id); if (index < 0) throw new ApiError({ code: "NOT_FOUND", message: "ไม่พบผู้ใช้", status: 404 }); users[index] = { ...users[index], ...user, id }; write(USERS_KEY, users); const { password: _password, ...safe } = users[index]; return safe; }
export async function deleteAdminUser(id) { const session = requireSession(); if (session.id === id) throw new ApiError({ code: "VALIDATION", message: "ไม่สามารถลบบัญชีที่กำลังใช้งาน", status: 422 }); const users = read(USERS_KEY, adminAccounts); write(USERS_KEY, users.filter((user) => user.id !== id)); }
