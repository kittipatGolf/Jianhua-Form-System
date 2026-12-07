"use client";

import type { ApplicationPayload, ApplyStepSlug, FileRef, PersonPayload } from "@/types/application";
import type { FormOptions, Option } from "@/types/content";
import { formatAddress } from "@/lib/address";
import { OTHER_VALUE } from "@/lib/data/prefixes";
import { calcAge } from "@/lib/date";
import { formatThaiDate } from "@/lib/date-th";
import { formatMask } from "@/lib/mask";
import { formatPersonName } from "@/lib/name";
import { ReviewList, ReviewSection, type ReviewItem } from "@/components/form";
import {
  HAS_ID_CARD_LABELS,
  labelOf,
  NAME_CHANGE_LABELS,
  STUDENT_TYPE_OPTIONS,
  TUITION_OPTIONS,
} from "../_lib/options";
import { stepHref } from "../_lib/routes";
import { APPLY_STEPS } from "../_lib/steps";
import { useFormOptions } from "./useFormOptions";

/* ---------- จัดรูปค่า (ว่าง = "" แล้ว ReviewList แสดง "–") ---------- */

const date = (iso: string) => (iso ? formatThaiDate(iso) : "");
const id13 = (v: string) => (v ? formatMask(v, "id13") : "");
const phone = (v: string) => (v ? formatMask(v, "phone") : "");
const file = (f: FileRef | null | undefined) => f?.name ?? "";

/** ตัวเลือกที่มี "อื่นๆ (ระบุ)": เลือกอื่นๆ แสดงค่าที่ระบุ · ไม่พบ label แสดง value */
const withOther = (value: string, other: string | undefined, options?: readonly Option[]) =>
  value === OTHER_VALUE ? (other ?? "") : labelOf(options, value) || value;

function age(birthDate: string, at: string): string {
  if (!birthDate) return "";
  const result = calcAge(birthDate, at || new Date());
  return result ? `${result.years} ปี ${result.months} เดือน` : "";
}

function origin(p: { ethnicity: string; ethnicityOther?: string; nationality: string; nationalityOther?: string; religion: string; religionOther?: string }, o: FormOptions | null) {
  return [
    withOther(p.ethnicity, p.ethnicityOther, o?.ethnicities),
    withOther(p.nationality, p.nationalityOther, o?.nationalities),
    withOther(p.religion, p.religionOther, o?.religions),
  ]
    .map((s) => s || "–")
    .join(" / ");
}

function personItems(p: PersonPayload, o: FormOptions | null): ReviewItem[] {
  const address = formatAddress(p.address);
  return [
    { label: "ชื่อ – นามสกุล", value: formatPersonName(p.name) },
    { label: "เลขประจำตัวประชาชน 13 หลัก", value: id13(p.idCard) },
    { label: "สำเนาบัตรประจำตัวประชาชน", value: file(p.idCardFile) },
    { label: "เชื้อชาติ / สัญชาติ / ศาสนา", value: origin(p, o) },
    { label: "สถานภาพ", value: withOther(p.lifeStatus, p.lifeStatusOther, o?.lifeStatuses) },
    { label: "อาชีพ", value: p.occupation },
    { label: "รายได้ต่อปี", value: labelOf(o?.annualIncomes, p.annualIncome) },
    { label: "เบอร์โทรศัพท์ที่ติดต่อได้", value: phone(p.phone) },
    {
      label: "ที่อยู่ตามทะเบียนบ้าน",
      value: address && p.sameAddressAsStudent ? `${address} (ที่อยู่เดียวกับนักเรียน)` : address,
    },
    { label: "สำเนาทะเบียนบ้าน", value: file(p.houseRegFile) },
  ];
}

/* ---------- รายการของแต่ละขั้น ---------- */

function sectionContent(slug: ApplyStepSlug, data: ApplicationPayload, o: FormOptions | null) {
  const { general, student, family, other } = data;

  if (slug === "general") {
    const level = labelOf(o?.gradeLevels, general.gradeLevel);
    return (
      <ReviewList
        items={[
          { label: "วันที่สมัครเข้าเรียน", value: date(general.applicationDate) },
          { label: "ระดับชั้นที่สมัคร", value: [level, general.grade].filter(Boolean).join(" ") },
        ]}
      />
    );
  }

  if (slug === "student") {
    const contact = formatAddress(student.contactAddress);
    return (
      <ReviewList
        items={[
          { label: "รูปชุดนักเรียน 1 นิ้ว", value: file(student.photo) },
          { label: "ชื่อ – นามสกุล", value: formatPersonName(student.name) },
          { label: "วันเกิด", value: date(student.birthDate) },
          { label: "อายุ", value: age(student.birthDate, general.applicationDate) },
          { label: "กลุ่มเลือด", value: labelOf(o?.bloodTypes, student.bloodType) || student.bloodType },
          { label: "โรคประจำตัว", value: student.medicalConditions },
          { label: "เลขประจำตัวประชาชน 13 หลัก", value: id13(student.idCard) },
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
        ]}
      />
    );
  }

  if (slug === "family") {
    const { guardian } = family;
    return (
      <div className="flex flex-col gap-4">
        <ReviewList
          items={[{ label: "สถานภาพปัจจุบันของบิดา-มารดา", value: labelOf(o?.parentsStatuses, family.parentsStatus) }]}
        />
        <ReviewList heading="ข้อมูลบิดา" items={personItems(family.father, o)} />
        <ReviewList heading="ข้อมูลมารดา" items={personItems(family.mother, o)} />
        <ReviewList
          heading="ข้อมูลผู้ปกครอง"
          items={[
            { label: "ชื่อ – นามสกุล", value: formatPersonName(guardian.name) },
            {
              label: "เกี่ยวข้องกับนักเรียนในฐานะ",
              value: withOther(guardian.relation, guardian.relationOther, o?.guardianRelations),
            },
            { label: "เบอร์โทรศัพท์ที่ติดต่อได้", value: phone(guardian.phone) },
          ]}
        />
      </div>
    );
  }

  return (
    <ReviewList
      items={[
        { label: "การเบิกค่าเล่าเรียน", value: labelOf(TUITION_OPTIONS, other.tuitionReimbursement) },
        { label: "ประเภทนักเรียน", value: labelOf(STUDENT_TYPE_OPTIONS, other.studentType) },
      ]}
    />
  );
}

export type ReviewSummaryProps = {
  /** ข้อมูลใบสมัครในรูปที่ส่ง backend (toApplicationPayload) */
  data: ApplicationPayload;
  /** หน้าพิมพ์: เปิดทุกกลุ่ม ไม่มีลิงก์แก้ไข */
  print?: boolean;
};

/** S10 สรุปข้อมูล 4 ขั้น (พับได้ · ลิงก์ "แก้ไข" กลับไปขั้นนั้น) ใช้ซ้ำในหน้าพิมพ์ใบสมัคร */
export function ReviewSummary({ data, print = false }: ReviewSummaryProps) {
  const options = useFormOptions();
  return (
    <div>
      {APPLY_STEPS.map((step, i) => (
        <ReviewSection
          key={step.slug}
          title={`ขั้นที่ ${i + 1} · ${step.label}`}
          editHref={print ? undefined : stepHref(step.slug)}
          collapsible={!print}
        >
          {sectionContent(step.slug, data, options)}
        </ReviewSection>
      ))}
    </div>
  );
}
