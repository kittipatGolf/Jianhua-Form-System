/**
 * โครงข้อมูลใบสมัคร
 *
 * S03 (general) และ S09 (other) เทียบกับ Figma แล้ว (node 68:729, 68:5399)
 * TODO(figma): S04 (student) และ S05 (family) ยังเป็นร่างจาก spec ให้ปรับตอนทำ UI ของขั้นนั้น
 */
import type { FileRef } from "./file";

export type { FileRef };

/* ---------- ชิ้นส่วนร่วม ---------- */

/** ที่อยู่ (ตรงกับ AddressGroup) หมู่ว่างได้ */
export type Address = {
  houseNo: string;
  moo: string;
  subdistrict: string;
  district: string;
  province: string;
  postcode: string;
};

/** ที่อยู่ตามทะเบียนบ้านในฟอร์ม (AddressGroup withUpload) */
export type RegisteredAddressValue = Address & { houseRegFile: FileRef | null };

/** ที่อยู่ติดต่อในฟอร์ม (AddressGroup showSameAs) · sameAs = ใช้ที่อยู่เดียวกับทะเบียนบ้าน */
export type ContactAddressValue = Address & { sameAs: boolean };

/** ชื่อ-นามสกุล (ตรงกับ NameGroup) prefix = "other" แล้วใช้ prefixOther */
export type PersonName = {
  prefix: string;
  prefixOther?: string;
  firstName: string;
  lastName: string;
};

/** ลายมือชื่อ (ตรงกับ SignatureField) */
export type SignatureValue = { mode: "draw"; dataUrl: string } | { mode: "typed"; text: string };

/** ระดับชั้นที่สมัคร: เตรียมอนุบาลไม่มีชั้นย่อย */
export type GradeLevel = "pre-kindergarten" | "kindergarten" | "primary" | "secondary";

/* ---------- บุคคล ---------- */

/** บิดา / มารดา */
export type Person = {
  name: PersonName;
  /** เลขประจำตัวประชาชน 13 หลัก (ไม่มีขีด) */
  idCard: string;
  nationality: string;
  nationalityOther?: string;
  religion: string;
  religionOther?: string;
  occupation: string;
  workplace: string;
  /** value จากตัวเลือก "รายได้ต่อปี" */
  annualIncome: string;
  /** เบอร์มือถือ 10 หลัก (ไม่มีขีด) */
  phone: string;
};

/** ผู้ปกครอง: เป็นบิดา มารดา หรือบุคคลอื่น (กรอก person เฉพาะ "other") */
export type Guardian = {
  type: "father" | "mother" | "other";
  /** ความเกี่ยวข้องกับนักเรียน (เฉพาะ type = "other") */
  relation?: string;
  person?: Person;
};

export type Student = {
  name: PersonName;
  /** เลขประจำตัวประชาชน 13 หลัก (ไม่มีขีด) */
  idCard: string;
  /** วันเกิด ISO "YYYY-MM-DD" (ค.ศ.) */
  birthDate: string;
  bloodType: string;
  ethnicity: string;
  ethnicityOther?: string;
  nationality: string;
  nationalityOther?: string;
  religion: string;
  religionOther?: string;
  photo: FileRef | null;
  registeredAddress: RegisteredAddressValue;
  contactAddress: ContactAddressValue;
};

/* ---------- ฟอร์มแยกตามขั้น ---------- */

/** S03 ข้อมูลทั่วไป */
export type GeneralSection = {
  gradeLevel: GradeLevel | "";
  /** ชั้นย่อย เช่น "อ.1", "ป.1" (เตรียมอนุบาลเว้นว่าง) */
  grade: string;
  /** วันที่สมัคร ISO "YYYY-MM-DD" (ระบบเติมวันนี้ให้) ใช้คำนวณอายุ */
  applicationDate: string;
};

/** S04 ข้อมูลนักเรียน */
export type StudentSection = Student;

/** S05 ข้อมูลครอบครัว */
export type FamilySection = {
  father: Person;
  mother: Person;
  /** value จากตัวเลือก "สถานภาพปัจจุบันของบิดา-มารดา" */
  parentsStatus: string;
  parentsStatusOther?: string;
  guardian: Guardian;
};

/** การเบิกค่าเล่าเรียน: เบิกได้ / เบิกไม่ได้ */
export type TuitionReimbursement = "eligible" | "ineligible";

/** ประเภทนักเรียน: ไป-กลับ / ประจำ */
export type StudentType = "day" | "boarding";

/** S09 ข้อมูลอื่นๆ */
export type OtherSection = {
  tuitionReimbursement: TuitionReimbursement | "";
  studentType: StudentType | "";
};

/** ค่าทั้งฟอร์ม (ค่าใน react-hook-form และในร่าง) แยกตามขั้น · ตอนส่ง backend แปลงด้วย toApplicationPayload() */
export type ApplicationForm = {
  general: GeneralSection;
  student: StudentSection;
  family: FamilySection;
  other: OtherSection;
};

export type ApplyStepSlug = keyof ApplicationForm;

/* ---------- ค่าที่ส่ง backend ---------- */

/** นักเรียนในรูปที่ส่ง backend: ที่อยู่ติดต่อครบทุกช่องเสมอ + flag contactSameAsRegistered */
export type StudentPayload = Omit<Student, "registeredAddress" | "contactAddress"> & {
  registeredAddress: Address;
  houseRegFile: FileRef | null;
  contactAddress: Address;
  contactSameAsRegistered: boolean;
};

export type ApplicationPayload = Omit<ApplicationForm, "student"> & { student: StudentPayload };

/* ---------- ใบสมัครที่บันทึกแล้ว ---------- */

/** สถานะใบสมัคร (ตรงกับ StatusBadge) */
export type ApplicationStatus =
  | "submitted"
  | "slip-pending"
  | "slip-approved"
  | "slip-rejected"
  | "handover-done";

export type Agreement = {
  guardianName: string;
  signature: SignatureValue;
  /** วันที่ลงนาม ISO */
  date: string;
};

export type Application = {
  id: string;
  /** เลขใบสมัคร เช่น "JH2570-000123" */
  no: string;
  status: ApplicationStatus;
  /** ISO datetime */
  createdAt: string;
  form: ApplicationPayload;
  slip?: FileRef;
  agreement?: Agreement;
};
