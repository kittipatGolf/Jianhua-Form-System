/** รอบรับสมัคร */
export type AdmissionRound = {
  /** ปีการศึกษา (พ.ศ.) */
  year: number;
  isOpen: boolean;
  /** วันเปิดรับสมัคร ISO "YYYY-MM-DD" (ค.ศ.) */
  openDate: string;
  /** วันปิดรับสมัคร ISO "YYYY-MM-DD" (ค.ศ.) */
  closeDate: string;
  /** ประกาศรับสมัคร (PDF) */
  pdfUrl: string;
};
