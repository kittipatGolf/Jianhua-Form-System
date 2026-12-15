/**
 * จัดข้อมูลใบสมัครเป็นรายการ ป้าย–ค่า แยกตามขั้น (ค่าว่าง = "" ให้ตัวแสดงผลใส่ "–")
 * ใช้ในหน้าตรวจสอบก่อนบันทึก (S10) และหน้าพิมพ์ใบสมัคร
 */
import { OTHER_VALUE } from "../lib/data.js";
import { formatAge, formatThaiDate } from "../lib/date.js";
import { formatAddress, formatPersonName } from "../lib/format.js";
import { formatMask } from "../lib/mask.js";
import {
  APPLY_STEPS,
  HAS_ID_CARD_LABELS,
  labelOf,
  NAME_CHANGE_LABELS,
  STUDENT_TYPE_OPTIONS,
  stepTitle,
  TUITION_OPTIONS,
} from "./steps.js";

const formatDate = (iso) => (iso ? formatThaiDate(iso) : "");
const formatId13 = (v) => (v ? formatMask(v, "id13") : "");
const formatPhone = (v) => (v ? formatMask(v, "phone") : "");
const file = (f) => f?.name ?? "";

/** ตัวเลือกที่มี "อื่นๆ (ระบุ)": เลือกอื่นๆ แสดงค่าที่ระบุ · ไม่พบ label แสดง value */
const withOther = (value, other, options) =>
  value === OTHER_VALUE ? (other ?? "") : labelOf(options, value) || value;

/** "ประถมศึกษา ป.1" */
function formatGrade(general, o) {
  const level = labelOf(o?.gradeLevels, general.gradeLevel);
  return [level, general.grade].filter(Boolean).join(" ");
}

function origin(p, o) {
  return [
    withOther(p.ethnicity, p.ethnicityOther, o?.ethnicities),
    withOther(p.nationality, p.nationalityOther, o?.nationalities),
    withOther(p.religion, p.religionOther, o?.religions),
  ]
    .map((s) => s || "–")
    .join(" / ");
}

function personItems(p, o) {
  const address = formatAddress(p.address);
  return [
    { label: "ชื่อ – นามสกุล", value: formatPersonName(p.name) },
    { label: "เลขประจำตัวประชาชน 13 หลัก", value: formatId13(p.idCard) },
    { label: "สำเนาบัตรประจำตัวประชาชน", value: file(p.idCardFile) },
    { label: "เชื้อชาติ / สัญชาติ / ศาสนา", value: origin(p, o) },
    { label: "สถานภาพ", value: withOther(p.lifeStatus, p.lifeStatusOther, o?.lifeStatuses) },
    { label: "อาชีพ", value: p.occupation },
    { label: "รายได้ต่อปี", value: labelOf(o?.annualIncomes, p.annualIncome) },
    { label: "เบอร์โทรศัพท์ที่ติดต่อได้", value: formatPhone(p.phone) },
    {
      label: "ที่อยู่ตามทะเบียนบ้าน",
      value: address && p.sameAddressAsStudent ? `${address} (ที่อยู่เดียวกับนักเรียน)` : address,
    },
    { label: "สำเนาทะเบียนบ้าน", value: file(p.houseRegFile) },
  ];
}

function sectionGroups(slug, data, o) {
  const { general, student, family, other } = data;

  if (slug === "general") {
    return [
      {
        items: [
          { label: "วันที่สมัครเข้าเรียน", value: formatDate(general.applicationDate) },
          { label: "ระดับชั้นที่สมัคร", value: formatGrade(general, o) },
        ],
      },
    ];
  }

  if (slug === "student") {
    const contact = formatAddress(student.contactAddress);
    return [
      {
        items: [
          { label: "รูปชุดนักเรียน 1 นิ้ว", value: file(student.photo) },
          { label: "ชื่อ – นามสกุล", value: formatPersonName(student.name) },
          { label: "วันเกิด", value: formatDate(student.birthDate) },
          { label: "อายุ", value: formatAge(student.birthDate, general.applicationDate) },
          { label: "กลุ่มเลือด", value: labelOf(o?.bloodTypes, student.bloodType) || student.bloodType },
          { label: "โรคประจำตัว", value: student.medicalConditions },
          { label: "เลขประจำตัวประชาชน 13 หลัก", value: formatId13(student.idCard) },
          { label: "บัตรประจำตัวประชาชน", value: student.hasIdCard ? HAS_ID_CARD_LABELS[student.hasIdCard] : "" },
          ...(student.hasIdCard === "yes"
            ? [{ label: "สำเนาบัตรประจำตัวประชาชน", value: file(student.idCardFile) }]
            : []),
          { label: "สำเนาสูติบัตรนักเรียน", value: file(student.birthCertFile) },
          { label: "ที่อยู่ตามทะเบียนบ้าน", value: formatAddress(student.registeredAddress) },
          { label: "สำเนาทะเบียนบ้าน", value: file(student.houseRegFile) },
          {
            label: "ที่อยู่ที่สามารถติดต่อได้",
            value: contact && student.contactSameAsRegistered ? `${contact} (ที่อยู่เดียวกับทะเบียนบ้าน)` : contact,
          },
          { label: "เชื้อชาติ / สัญชาติ / ศาสนา", value: origin(student, o) },
          {
            label: "เคยเปลี่ยนชื่อ – นามสกุล",
            value: student.hasNameChange ? NAME_CHANGE_LABELS[student.hasNameChange] : "",
          },
          ...(student.hasNameChange === "yes"
            ? [{ label: "หลักฐานการเปลี่ยนชื่อ – นามสกุล", value: file(student.nameChangeFile) }]
            : []),
        ],
      },
    ];
  }

  if (slug === "family") {
    const { guardian } = family;
    return [
      { items: [{ label: "สถานภาพปัจจุบันของบิดา-มารดา", value: labelOf(o?.parentsStatuses, family.parentsStatus) }] },
      { heading: "ข้อมูลบิดา", items: personItems(family.father, o) },
      { heading: "ข้อมูลมารดา", items: personItems(family.mother, o) },
      {
        heading: "ข้อมูลผู้ปกครอง",
        items: [
          { label: "ชื่อ – นามสกุล", value: formatPersonName(guardian.name) },
          {
            label: "เกี่ยวข้องกับนักเรียนในฐานะ",
            value: withOther(guardian.relation, guardian.relationOther, o?.guardianRelations),
          },
          { label: "เบอร์โทรศัพท์ที่ติดต่อได้", value: formatPhone(guardian.phone) },
        ],
      },
    ];
  }

  return [
    {
      items: [
        { label: "การเบิกค่าเล่าเรียน", value: labelOf(TUITION_OPTIONS, other.tuitionReimbursement) },
        { label: "ประเภทนักเรียน", value: labelOf(STUDENT_TYPE_OPTIONS, other.studentType) },
      ],
    },
  ];
}

/** ข้อมูลใบสมัครทั้ง 4 ขั้น (data = ค่าที่ผ่าน toApplicationPayload แล้ว) · options = null ระหว่างโหลด */
export function buildApplicationSummary(data, options) {
  return APPLY_STEPS.map((step) => ({
    slug: step.slug,
    title: stepTitle(step.slug),
    groups: sectionGroups(step.slug, data, options),
  }));
}
