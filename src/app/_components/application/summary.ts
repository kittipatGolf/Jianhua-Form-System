/**
 * จัดข้อมูลใบสมัครเป็นรายการ ป้าย–ค่า แยกตามขั้น (ค่าว่าง = "" ให้ตัวแสดงผลใส่ "–")
 * ใช้ร่วมกัน: หน้าสรุป S10 / หน้าพิมพ์ฝั่งผู้ปกครอง และหน้ารายละเอียดใบสมัครใน CMS (A04)
 */
import type { ApplicationPayload, ApplyStepSlug, FileRef, PersonPayload } from "@/types/application";
import type { FormOptions, Option } from "@/types/content";
import { formatAddress } from "@/lib/address";
import { OTHER_VALUE } from "@/lib/data/prefixes";
import { calcAge } from "@/lib/date";
import { formatThaiDate } from "@/lib/date-th";
import { formatMask } from "@/lib/mask";
import { formatPersonName } from "@/lib/name";
import { formatGrade } from "./grade";
import {
  HAS_ID_CARD_LABELS,
  labelOf,
  NAME_CHANGE_LABELS,
  STUDENT_TYPE_OPTIONS,
  TUITION_OPTIONS,
} from "./options";
import { APPLICATION_STEPS, stepTitle } from "./steps";

export type SummaryItem = { label: string; value: string };
export type SummaryGroup = { heading?: string; items: SummaryItem[] };
export type SummarySection = { slug: ApplyStepSlug; title: string; groups: SummaryGroup[] };

/* ---------- จัดรูปค่า ---------- */

export const formatDate = (iso: string) => (iso ? formatThaiDate(iso) : "");
export const formatId13 = (v: string) => (v ? formatMask(v, "id13") : "");
export const formatPhone = (v: string) => (v ? formatMask(v, "phone") : "");
const file = (f: FileRef | null | undefined) => f?.name ?? "";

/** ตัวเลือกที่มี "อื่นๆ (ระบุ)": เลือกอื่นๆ แสดงค่าที่ระบุ · ไม่พบ label แสดง value */
export const withOther = (value: string, other: string | undefined, options?: readonly Option[]) =>
  value === OTHER_VALUE ? (other ?? "") : labelOf(options, value) || value;

export function formatAge(birthDate: string, at: string): string {
  if (!birthDate) return "";
  const result = calcAge(birthDate, at || new Date());
  return result ? `${result.years} ปี ${result.months} เดือน` : "";
}

type OriginFields = {
  ethnicity: string;
  ethnicityOther?: string;
  nationality: string;
  nationalityOther?: string;
  religion: string;
  religionOther?: string;
};

function origin(p: OriginFields, o: FormOptions | null) {
  return [
    withOther(p.ethnicity, p.ethnicityOther, o?.ethnicities),
    withOther(p.nationality, p.nationalityOther, o?.nationalities),
    withOther(p.religion, p.religionOther, o?.religions),
  ]
    .map((s) => s || "–")
    .join(" / ");
}

function personItems(p: PersonPayload, o: FormOptions | null): SummaryItem[] {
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

/* ---------- รายการของแต่ละขั้น ---------- */

function sectionGroups(slug: ApplyStepSlug, data: ApplicationPayload, o: FormOptions | null): SummaryGroup[] {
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

/** ข้อมูลใบสมัครทั้ง 4 ขั้น · options = null ระหว่างโหลดตัวเลือก (ค่าที่ต้องใช้ label แสดง value ไปก่อน) */
export function buildApplicationSummary(data: ApplicationPayload, options: FormOptions | null): SummarySection[] {
  return APPLICATION_STEPS.map((step) => ({
    slug: step.slug,
    title: stepTitle(step.slug),
    groups: sectionGroups(step.slug, data, options),
  }));
}
