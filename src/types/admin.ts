/** ผู้ใช้และข้อมูลของหลังบ้าน (CMS) */
import type { Agreement, Application, ApplicationStatus, GradeLevel, Guardian, PersonName, SignatureValue, SlipReview } from "./application";
import type { AdmissionRound } from "./round";

/** ตอนนี้มีแค่ "admin" = ผู้ดูแลระบบ (เห็นทุกเมนู) · Figma ยังไม่มี UI ของ role อื่น */
export type AdminRole = "admin";

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
};

/** คำเชิญที่บันทึกใน CMS ก่อนเชื่อมบริการส่งอีเมลและจัดการบัญชี */
export type AdminInvitation = {
  id: string;
  name: string;
  email: string;
  role: AdminRole | "staff";
};

/** ตัวเลขบนเมนู Sidebar */
export type AdminCounts = {
  /** สลิปรอตรวจ (slip-pending) */
  slipPending: number;
  /** สลิปผ่านและผู้ปกครองลงชื่อแล้ว รอเจ้าหน้าที่รับมอบตัว */
  handoverPending: number;
};

/** บัญชีทดสอบที่หน้าเข้าสู่ระบบแสดงให้กดเข้าได้ทันที (เฉพาะโหมด mock) */
export type DemoAccount = Pick<AdminUser, "name" | "email" | "role"> & { password: string };

/* ---------- ใบสมัคร ---------- */

/** แถวในตารางใบสมัคร (A02 ใบสมัครล่าสุด · A03) */
export type ApplicationRow = {
  id: string;
  no: string;
  status: ApplicationStatus;
  /** ISO datetime */
  createdAt: string;
  studentName: PersonName;
  gradeLevel: GradeLevel | "";
  grade: string;
  /** เลขประจำตัวประชาชน 13 หลัก (ไม่มีขีด) */
  idCard: string;
};

/** ช่วงวันที่สมัคร: วันนี้ · 7 วัน · 30 วันล่าสุด */
export type DateRangeFilter = "today" | "7d" | "30d";

export type ApplicationFilters = {
  /** ปีการศึกษา (พ.ศ.) */
  year: number;
  /** ค้นหาเลขที่ใบสมัคร ชื่อ-นามสกุล หรือเลขบัตร 13 หลัก */
  q?: string;
  status?: ApplicationStatus;
  level?: GradeLevel;
  date?: DateRangeFilter;
  /** เริ่ม 1 (ตั้งต้น 1) */
  page?: number;
  /** ตั้งต้น 20 */
  pageSize?: number;
};

export type ApplicationList = {
  items: ApplicationRow[];
  /** จำนวนที่ตรงตัวกรองทั้งหมด */
  total: number;
  page: number;
  pageSize: number;
};

/** A02 ภาพรวมของปีการศึกษา */
export type AdminDashboard = {
  year: number;
  round: AdmissionRound | null;
  total: number;
  /** ใบสมัครใหม่ใน 7 วันล่าสุด */
  newLast7Days: number;
  slipPending: number;
  /** เวลาแนบสลิปของรายการที่รอตรวจนานที่สุด (ISO) */
  oldestSlipPendingAt: string | null;
  slipRejected: number;
  /** สลิปผ่านและผู้ปกครองลงชื่อแล้ว รอเจ้าหน้าที่รับมอบตัว */
  handoverPending: number;
  handoverDone: number;
  /** จำนวนตามระดับชั้นและชั้นย่อย (เรียงตามลำดับชั้น · เฉพาะที่มีผู้สมัคร) */
  byGrade: { gradeLevel: GradeLevel; grade: string; count: number }[];
  /** ใบสมัครล่าสุด 5 ใบ */
  recent: ApplicationRow[];
};

/** A04 รายละเอียดใบสมัคร */
export type ApplicationDetail = Application;

/** คิว A05 กรองตามเวลาส่งสลิป (ไม่ใช่เวลาสมัคร) */
export type SlipQueueFilters = Pick<ApplicationFilters, "year" | "q" | "level" | "date" | "page">;

export type SlipQueueRow = Pick<ApplicationRow, "id" | "no" | "studentName" | "gradeLevel" | "grade"> &
  Pick<Application, "slip" | "slipAt"> & {
    guardian: Pick<Guardian, "name" | "phone">;
  };

type AdminQueue<Row> = Omit<ApplicationList, "items"> & {
  items: Row[];
  /** คิวทั้งหมดของปี ก่อนใช้ตัวกรอง */
  pendingCount: number;
};

export type SlipQueue = AdminQueue<SlipQueueRow>;

export type ReviewSlipInput = Pick<SlipReview, "result"> & {
  /** ใช้กับผลผ่านหรือไม่ผ่าน แต่บังคับกรอกเฉพาะผลไม่ผ่าน */
  note: string;
  /** กันการบันทึกผลให้สลิปคนละไฟล์กับที่เปิดตรวจ */
  slipId?: string;
};

/** คิว A06 กรองตามวันที่ผู้ปกครองลงชื่อ */
export type HandoverQueueFilters = Pick<ApplicationFilters, "year" | "q" | "level" | "date" | "page">;

export type HandoverQueueRow = Pick<ApplicationRow, "id" | "no" | "studentName" | "gradeLevel" | "grade"> &
  Pick<Application, "agreementAt"> & {
    agreement: Agreement;
    guardian: Pick<Guardian, "relation" | "relationOther">;
  };

export type HandoverQueue = AdminQueue<HandoverQueueRow>;

export type CompleteHandoverInput = {
  receiverName: string;
  signature: Extract<SignatureValue, { mode: "draw" }>;
};
