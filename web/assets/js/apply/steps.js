/** ขั้นของฟอร์มสมัคร · เส้นทางของหน้า · ค่าเริ่มต้นของฟอร์ม · ตัวกันข้ามหน้า */
import { validateFamily, validateGeneral, validateOther, validateStudent } from "./validate.js";

/** 4 ขั้น: slug · ชื่อใน Stepper · ตัวตรวจของขั้น */
export const APPLY_STEPS = [
  { slug: "general", label: "ข้อมูลทั่วไป", validate: validateGeneral },
  { slug: "student", label: "ข้อมูลนักเรียน", validate: validateStudent },
  { slug: "family", label: "ข้อมูลบิดา มารดา และผู้ปกครอง", validate: validateFamily },
  { slug: "other", label: "ข้อมูลอื่นๆ", validate: validateOther },
];

export const STEP_SLUGS = APPLY_STEPS.map((s) => s.slug);
export const isStepSlug = (v) => STEP_SLUGS.includes(v);
export const stepIndex = (slug) => STEP_SLUGS.indexOf(slug);
export const stepLabel = (slug) => APPLY_STEPS.find((s) => s.slug === slug)?.label ?? "";
/** "ขั้นที่ 2 · ข้อมูลนักเรียน" */
export const stepTitle = (slug) => `ขั้นที่ ${stepIndex(slug) + 1} · ${stepLabel(slug)}`;

/** หน้าในกลุ่มตรวจสอบสถานะ */
export const STATUS_ROUTES = {
  index: "/status/",
  payment: "/status/payment.html",
  slipSent: "/status/slip-sent.html",
  handoverDone: "/status/handover-done.html",
};

/** หน้าในฟีเจอร์สมัคร (ไฟล์ HTML ใน /apply/) */
export const APPLY_ROUTES = {
  prepare: "/apply/",
  review: "/apply/review.html",
  payment: "/apply/payment.html",
  agreement: "/apply/agreement.html",
  done: "/apply/done.html",
  /** หน้าพิมพ์ใบสมัคร (ชั่วคราวแทนไฟล์ PDF จาก backend) */
  donePrint: "/apply/print.html",
  /** หน้าตรวจสอบสถานะ (S20–S21) */
  status: STATUS_ROUTES.index,
};

export const stepHref = (slug) => `/apply/form.html?step=${slug}`;

/** หน้าหลังส่งใบสมัครใน flow สมัคร: ต้องมี applicationId ใน sessionStorage */
export const isPostSubmitPage = (page) => page === "payment" || page === "done";

/**
 * ขั้นแรกที่ยังตรวจไม่ผ่าน (null = ผ่านทุกขั้น)
 * @param upTo ตรวจเฉพาะขั้นก่อน index นี้ (ตั้งต้น = ทุกขั้น)
 */
export function getFirstInvalidStep(values, upTo = APPLY_STEPS.length) {
  for (let i = 0; i < Math.min(upTo, APPLY_STEPS.length); i++) {
    if (Object.keys(APPLY_STEPS[i].validate(values)).length > 0) return APPLY_STEPS[i].slug;
  }
  return null;
}

/**
 * หน้าที่ต้องพาไปแทน ถ้าเข้าหน้านี้ไม่ได้ (null = เข้าได้)
 * - ขั้นฟอร์ม / review: ทุกขั้นก่อนหน้าต้องผ่าน ไม่งั้นไปขั้นแรกที่ยังไม่ผ่าน
 * - payment / done: ต้องมี applicationId ไม่งั้นไป /apply/
 */
export function guardRedirect(page, values, hasApplication) {
  if (isPostSubmitPage(page)) return hasApplication ? null : APPLY_ROUTES.prepare;
  if (page === "prepare") return null;
  const upTo = page === "review" ? APPLY_STEPS.length : isStepSlug(page) ? stepIndex(page) : 0;
  const invalid = getFirstInvalidStep(values, upTo);
  return invalid ? stepHref(invalid) : null;
}

/**
 * ใบสมัครที่ส่งแล้วยังค้างใน flow สมัครหรือไม่ (null = ไม่ต้องพากลับเข้า flow สมัคร)
 * ยังไม่แนบสลิป / สลิปไม่ผ่าน → "payment" · ขั้นมอบตัวเริ่มจากหน้าสถานะเท่านั้น
 */
export function getPendingStep(app) {
  if (!app.slip || app.status === "submitted" || app.status === "slip-rejected") return "payment";
  return null;
}

/* ---------- ค่าเริ่มต้นของฟอร์ม ---------- */

const emptyAddress = () => ({ houseNo: "", moo: "", subdistrict: "", district: "", province: "", postcode: "" });
export const emptyName = () => ({ prefix: "", prefixOther: "", firstName: "", lastName: "" });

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
  address: { ...emptyAddress(), houseRegFile: null, sameAs: false },
});

/** ค่าเริ่มต้นของฟอร์มสมัคร (ทุกช่องว่าง) */
export function emptyApplicationForm() {
  return {
    general: { gradeLevel: "", grade: "", applicationDate: "" },
    student: {
      photo: null,
      name: emptyName(),
      birthDate: "",
      bloodType: "",
      medicalConditions: "",
      idCard: "",
      hasIdCard: "",
      idCardFile: null,
      birthCertFile: null,
      registeredAddress: { ...emptyAddress(), houseRegFile: null },
      contactAddress: { ...emptyAddress(), sameAs: false },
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
      guardian: { name: emptyName(), relation: "", relationOther: "", phone: "" },
    },
    other: { tuitionReimbursement: "", studentType: "" },
  };
}

/* ---------- ตัวเลือกที่ value ผูกกับเงื่อนไขในโค้ด ---------- */

/** S09 การเบิกค่าเล่าเรียน */
export const TUITION_OPTIONS = [
  { value: "eligible", label: "เบิกได้" },
  { value: "ineligible", label: "เบิกไม่ได้" },
];

/** S09 ประเภทนักเรียน */
export const STUDENT_TYPE_OPTIONS = [
  { value: "day", label: "นักเรียนไป-กลับ" },
  { value: "boarding", label: "นักเรียนประจำ" },
];

/** S04 มี/ไม่มีบัตรประจำตัวประชาชน */
export const HAS_ID_CARD_LABELS = { yes: "มีบัตรประจำตัวประชาชน", no: "ไม่มีบัตรประจำตัวประชาชน" };

/** S04 เคย/ไม่เคยเปลี่ยนชื่อ-นามสกุล */
export const NAME_CHANGE_LABELS = { yes: "เคย", no: "ไม่เคย" };

/** หา label จาก value ("" หรือไม่พบ = "") */
export const labelOf = (options, value) => options?.find((o) => o.value === value)?.label ?? "";
