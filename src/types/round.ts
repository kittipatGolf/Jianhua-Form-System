/** รอบรับสมัคร */
export type AdmissionRound = {
  /** ปีการศึกษา (พ.ศ.) */
  year: number;
  isOpen: boolean;
  /** สถานะของ CMS · backend เดิมที่ส่งแค่ isOpen ยังใช้ได้ */
  state?: RoundState;
  /** วันเปิดรับสมัคร ISO "YYYY-MM-DD" (ค.ศ.) */
  openDate: string;
  /** วันปิดรับสมัคร ISO "YYYY-MM-DD" (ค.ศ.) */
  closeDate: string;
  /** ประกาศรับสมัคร (PDF) */
  pdfUrl: string;
};

export type RoundState = "round-draft" | "round-open" | "round-closed";
export type RoundFormState = "form-draft" | "form-published" | "form-locked";

export type RoundOptionGroup = "annualIncomes" | "documents" | "religions";
export type RoundOption = { value: string; label: string; tag?: "required" | "optional" };

export type RoundSettings = Pick<AdmissionRound, "year" | "isOpen" | "openDate" | "closeDate"> & {
  fee: number;
  bankName: string;
  accountNo: string;
  accountName: string;
  refundNote: string;
  openGrades: string[];
  options: Record<RoundOptionGroup, RoundOption[]>;
};

export type AdminRound = RoundSettings & {
  state: RoundState;
  formState: RoundFormState;
  applicationCount: number;
  gradeChoices: { value: string; label: string }[];
};

export type AdminRoundRow = Pick<AdminRound, "year" | "openDate" | "closeDate" | "state" | "formState" | "applicationCount">;
