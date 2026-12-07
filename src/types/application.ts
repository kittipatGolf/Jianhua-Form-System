/**
 * โครงข้อมูลใบสมัคร
 *
 * เทียบกับ Figma แล้วทุกขั้น: S03 general (68:729) · S04 student (67:3029)
 * S05 family (137:6314 · บิดา/มารดาเสียชีวิต 82:10066) · S09 other (68:5399)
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

/**
 * ที่อยู่ตามทะเบียนบ้านของบิดา/มารดา (AddressGroup withUpload + showSameAs แบบ readOnly)
 * sameAs = ใช้ที่อยู่เดียวกับนักเรียน: คัดลอกที่อยู่มาและแก้ไม่ได้ แต่ยังต้องแนบสำเนาทะเบียนบ้าน
 */
export type ParentAddressValue = RegisteredAddressValue & { sameAs: boolean };

/** ชื่อ-นามสกุล (ตรงกับ NameGroup) prefix = "other" แล้วใช้ prefixOther */
export type PersonName = {
  prefix: string;
  prefixOther?: string;
  firstName: string;
  lastName: string;
};

/** คำตอบ ใช่/ไม่ (ConditionalUpload) */
export type YesNo = "yes" | "no";

/** ลายมือชื่อ (ตรงกับ SignatureField) */
export type SignatureValue = { mode: "draw"; dataUrl: string } | { mode: "typed"; text: string };

/** ระดับชั้นที่สมัคร: เตรียมอนุบาลไม่มีชั้นย่อย */
export type GradeLevel = "pre-kindergarten" | "kindergarten" | "primary" | "secondary";

/* ---------- บุคคล ---------- */

/** สถานภาพของบิดา/มารดา: มีชีวิตอยู่ / เสียชีวิต / อื่นๆ (ระบุใน lifeStatusOther) */
export type LifeStatus = "alive" | "deceased" | "other";

/** บิดา / มารดา (PersonSection) */
export type Person = {
  name: PersonName;
  /** เลขประจำตัวประชาชน 13 หลัก (ในฟอร์มมีขีด ตอนส่ง backend ตัดขีด) */
  idCard: string;
  /** สำเนาบัตรประจำตัวประชาชน */
  idCardFile: FileRef | null;
  ethnicity: string;
  ethnicityOther: string;
  nationality: string;
  nationalityOther: string;
  religion: string;
  religionOther: string;
  lifeStatus: LifeStatus | "";
  lifeStatusOther: string;
  /** อาชีพ · รายได้ · เบอร์โทร: บังคับ ยกเว้นเมื่อ lifeStatus = "deceased" */
  occupation: string;
  /** value จากตัวเลือก "รายได้ต่อปี" */
  annualIncome: string;
  /** เบอร์มือถือ 10 หลัก (ในฟอร์มมีขีด ตอนส่ง backend ตัดขีด) */
  phone: string;
  /** ที่อยู่ตามทะเบียนบ้าน + สำเนาทะเบียนบ้าน */
  address: ParentAddressValue;
};

/** ผู้ปกครองเกี่ยวข้องกับนักเรียนในฐานะ: บิดา / มารดา / อื่นๆ (ระบุใน relationOther) */
export type GuardianRelation = "father" | "mother" | "other";

/** ผู้ปกครอง: เลือกบิดาหรือมารดาแล้วระบบเติมชื่อและเบอร์ให้ (แก้ได้) */
export type Guardian = {
  name: PersonName;
  relation: GuardianRelation | "";
  relationOther: string;
  /** เบอร์มือถือ 10 หลัก (ในฟอร์มมีขีด ตอนส่ง backend ตัดขีด) */
  phone: string;
};

export type Student = {
  /** รูปชุดนักเรียน 1 นิ้ว */
  photo: FileRef | null;
  name: PersonName;
  /** วันเกิด ISO "YYYY-MM-DD" (ค.ศ.) */
  birthDate: string;
  bloodType: string;
  /** โรคประจำตัว (ไม่บังคับ) */
  medicalConditions: string;
  /** เลขประจำตัวประชาชน 13 หลัก (ในฟอร์มมีขีด ตอนส่ง backend ตัดขีด) */
  idCard: string;
  /** มีบัตรประจำตัวประชาชนหรือไม่ · "yes" ต้องแนบ idCardFile */
  hasIdCard: YesNo | "";
  idCardFile: FileRef | null;
  /** สำเนาสูติบัตร */
  birthCertFile: FileRef | null;
  registeredAddress: RegisteredAddressValue;
  contactAddress: ContactAddressValue;
  ethnicity: string;
  ethnicityOther: string;
  nationality: string;
  nationalityOther: string;
  religion: string;
  religionOther: string;
  /** เคยเปลี่ยนชื่อ-นามสกุลหรือไม่ · "yes" ต้องแนบ nameChangeFile */
  hasNameChange: YesNo | "";
  nameChangeFile: FileRef | null;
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

/** S05 ข้อมูลบิดา มารดา และผู้ปกครอง */
export type FamilySection = {
  /** value จากตัวเลือก "สถานภาพปัจจุบันของบิดา-มารดา" */
  parentsStatus: string;
  father: Person;
  mother: Person;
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

/** บิดา/มารดาในรูปที่ส่ง backend: ที่อยู่แยกจากไฟล์ + flag sameAddressAsStudent */
export type PersonPayload = Omit<Person, "address"> & {
  address: Address;
  houseRegFile: FileRef | null;
  sameAddressAsStudent: boolean;
};

export type FamilyPayload = Omit<FamilySection, "father" | "mother"> & {
  father: PersonPayload;
  mother: PersonPayload;
};

export type ApplicationPayload = Omit<ApplicationForm, "student" | "family"> & {
  student: StudentPayload;
  family: FamilyPayload;
};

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

/** ผลตรวจสลิป */
export type SlipReview = {
  result: "approved" | "rejected";
  /** ISO datetime */
  at: string;
  /** ชื่อเจ้าหน้าที่ */
  by: string;
  /** เหตุผลที่ไม่ผ่าน */
  reason?: string;
  /** หมายเหตุประกอบผลผ่าน */
  note?: string;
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
  /** เวลาที่แนบสลิป (ISO datetime) */
  slipAt?: string;
  /** ผลตรวจสลิปของเจ้าหน้าที่ (มีเมื่อสถานะเป็น slip-approved / slip-rejected / handover-done) */
  slipReview?: SlipReview;
  agreement?: Agreement;
  /** เวลาที่ผู้ปกครองลงชื่อมอบตัว (ISO datetime) */
  agreementAt?: string;
  /** เจ้าหน้าที่รับมอบตัวแล้ว (สถานะ handover-done) */
  handover?: { at: string; by: string; signature?: Extract<SignatureValue, { mode: "draw" }> };
};
