/**
 * ตรวจค่าฟอร์มสมัคร (แทน zod schema ของระบบเดิม: src/lib/validation/schemas.ts และ apply/_lib/schema/*)
 * ทุกฟังก์ชันคืน { "path.ของ.ช่อง": "ข้อความ error" } · ไม่มี error = {}
 * ช่องละ 1 ข้อความ: ใช้ข้อแรกที่ไม่ผ่านตามลำดับเดียวกับ schema เดิม
 */
import { OTHER_VALUE } from "../lib/data.js";
import { todayISO, toYMD } from "../lib/date.js";
import { isValidThaiId, unmask } from "../lib/mask.js";
import { messages } from "../messages.js";

/** ตัวเก็บ error ของ path หนึ่ง ๆ (ข้อแรกชนะ) */
function collector(errors, base) {
  const full = (key) => (base ? `${base}.${key}` : key);
  return {
    add(key, message) {
      const path = full(key);
      if (!(path in errors)) errors[path] = message;
    },
    at: (key) => collector(errors, full(key)),
  };
}

const str = (v) => (typeof v === "string" ? v : "");
const filled = (v) => str(v).trim() !== "";

/* ---------- ชิ้นส่วนที่ใช้ซ้ำ ---------- */

const requiredText = (c, key, value) => !filled(value) && c.add(key, messages.required);
const requiredSelect = (c, key, value) => !str(value) && c.add(key, messages.requiredSelect);
const requiredFile = (c, key, value) => !value && c.add(key, messages.requiredFile);

function thaiId(c, key, value) {
  if (unmask(str(value)).length !== 13) c.add(key, messages.id13Length);
  else if (!isValidThaiId(str(value))) c.add(key, messages.id13Invalid);
}

const isPhone = (value) => /^0\d{9}$/.test(unmask(str(value)));
const phone = (c, key, value) => !isPhone(value) && c.add(key, messages.phone);

function date(c, key, value) {
  if (!str(value)) c.add(key, messages.dateRequired);
  else if (!toYMD(value)) c.add(key, messages.dateInvalid);
}

/** เลือก "อื่นๆ (ระบุ)" แล้วต้องกรอกช่องระบุ */
function other(c, data, field, otherField) {
  if (data[field] === OTHER_VALUE && !filled(data[otherField])) c.add(otherField, messages.requiredOther);
}

/** ตอบ "yes" แล้วต้องแนบไฟล์ */
function conditionalFile(c, data, field, fileField) {
  if (data[field] === "yes" && !data[fileField]) c.add(fileField, messages.requiredFile);
}

/** คำนำหน้า (+ ระบุ) · ชื่อ · นามสกุล */
export function nameGroup(c, name = {}) {
  requiredSelect(c, "prefix", name.prefix);
  requiredText(c, "firstName", name.firstName);
  requiredText(c, "lastName", name.lastName);
  other(c, name, "prefix", "prefixOther");
}

/** ที่อยู่ · withUpload = บังคับสำเนาทะเบียนบ้าน · withSameAs = ติ๊ก sameAs แล้วไม่ตรวจ */
function address(c, a = {}, { withUpload = false, withSameAs = false } = {}) {
  if (withSameAs && a.sameAs) return;
  requiredText(c, "houseNo", a.houseNo);
  requiredText(c, "subdistrict", a.subdistrict);
  requiredText(c, "district", a.district);
  requiredSelect(c, "province", a.province);
  if (!/^\d{5}$/.test(str(a.postcode).trim())) c.add("postcode", messages.postcode);
  if (withUpload) requiredFile(c, "houseRegFile", a.houseRegFile);
}

function origin(c, p) {
  requiredSelect(c, "ethnicity", p.ethnicity);
  requiredSelect(c, "nationality", p.nationality);
  requiredSelect(c, "religion", p.religion);
  other(c, p, "ethnicity", "ethnicityOther");
  other(c, p, "nationality", "nationalityOther");
  other(c, p, "religion", "religionOther");
}

/* ---------- ระดับชั้น ---------- */

/** ระดับชั้นที่ไม่มีชั้นย่อย (ไม่ต้องเลือกชั้น) */
const LEVELS_WITHOUT_GRADE = ["pre-kindergarten"];

/** เลือกระดับชั้นแล้ว และระดับนั้นมีชั้นย่อยให้เลือก */
export const levelHasGrades = (level) => level !== "" && !LEVELS_WITHOUT_GRADE.includes(level);

/** บิดาหรือมารดาเสียชีวิต: อาชีพ รายได้ และเบอร์โทรไม่บังคับ */
export const isDeceased = (lifeStatus) => lifeStatus === "deceased";

/* ---------- ขั้นของฟอร์ม ---------- */

/** S03 ข้อมูลทั่วไป */
export function validateGeneral(values, errors = {}) {
  const c = collector(errors, "general");
  const g = values.general ?? {};
  requiredSelect(c, "gradeLevel", g.gradeLevel);
  if (levelHasGrades(str(g.gradeLevel)) && !g.grade) c.add("grade", messages.requiredSelect);
  return errors;
}

/** S04 ข้อมูลนักเรียน */
export function validateStudent(values, errors = {}) {
  const c = collector(errors, "student");
  const s = values.student ?? {};
  requiredFile(c, "photo", s.photo);
  nameGroup(c.at("name"), s.name);
  date(c, "birthDate", s.birthDate);
  if (str(s.birthDate) > todayISO()) c.add("birthDate", messages.dateInFuture);
  requiredSelect(c, "bloodType", s.bloodType);
  thaiId(c, "idCard", s.idCard);
  requiredSelect(c, "hasIdCard", s.hasIdCard);
  requiredFile(c, "birthCertFile", s.birthCertFile);
  address(c.at("registeredAddress"), s.registeredAddress, { withUpload: true });
  address(c.at("contactAddress"), s.contactAddress, { withSameAs: true });
  origin(c, s);
  requiredSelect(c, "hasNameChange", s.hasNameChange);
  conditionalFile(c, s, "hasIdCard", "idCardFile");
  conditionalFile(c, s, "hasNameChange", "nameChangeFile");
  return errors;
}

function person(c, p = {}) {
  nameGroup(c.at("name"), p.name);
  thaiId(c, "idCard", p.idCard);
  requiredFile(c, "idCardFile", p.idCardFile);
  requiredSelect(c, "ethnicity", p.ethnicity);
  requiredSelect(c, "nationality", p.nationality);
  requiredSelect(c, "religion", p.religion);
  requiredSelect(c, "lifeStatus", p.lifeStatus);
  // ติ๊ก "ใช้ที่อยู่เดียวกับนักเรียน" แล้วค่าถูกคัดลอกมา จึงตรวจทุกช่องเหมือนเดิม (รวมสำเนาทะเบียนบ้าน)
  address(c.at("address"), p.address, { withUpload: true });
  other(c, p, "ethnicity", "ethnicityOther");
  other(c, p, "nationality", "nationalityOther");
  other(c, p, "religion", "religionOther");
  other(c, p, "lifeStatus", "lifeStatusOther");
  const optional = isDeceased(p.lifeStatus);
  if (!optional && !filled(p.occupation)) c.add("occupation", messages.required);
  if (!optional && !p.annualIncome) c.add("annualIncome", messages.requiredSelect);
  // ไม่บังคับก็ยังต้องถูกรูปแบบถ้ากรอกมา
  if ((!optional || p.phone) && !isPhone(p.phone)) c.add("phone", messages.phone);
}

/** S05 ข้อมูลบิดา มารดา และผู้ปกครอง */
export function validateFamily(values, errors = {}) {
  const c = collector(errors, "family");
  const f = values.family ?? {};
  requiredSelect(c, "parentsStatus", f.parentsStatus);
  person(c.at("father"), f.father);
  person(c.at("mother"), f.mother);
  const g = c.at("guardian");
  const guardian = f.guardian ?? {};
  nameGroup(g.at("name"), guardian.name);
  requiredSelect(g, "relation", guardian.relation);
  phone(g, "phone", guardian.phone);
  other(g, guardian, "relation", "relationOther");
  return errors;
}

/** S09 ข้อมูลอื่นๆ */
export function validateOther(values, errors = {}) {
  const c = collector(errors, "other");
  const o = values.other ?? {};
  requiredSelect(c, "tuitionReimbursement", o.tuitionReimbursement);
  requiredSelect(c, "studentType", o.studentType);
  return errors;
}

/** ทุกขั้นรวมกัน (หน้าตรวจสอบก่อนบันทึก) */
export function validateAll(values) {
  const errors = {};
  validateGeneral(values, errors);
  validateStudent(values, errors);
  validateFamily(values, errors);
  validateOther(values, errors);
  return errors;
}

/** S12 แบบฟอร์มมอบตัว */
export function validateAgreement(values) {
  const errors = {};
  const c = collector(errors, "");
  nameGroup(c.at("guardianName"), values.guardianName);
  const sig = values.signature;
  const signed = sig?.mode === "draw" ? Boolean(sig.dataUrl) : Boolean(sig?.text?.trim());
  if (!signed) c.add("signature", messages.signatureRequired);
  date(c, "date", values.date);
  return errors;
}
