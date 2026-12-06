/** รอบรับสมัคร */
export type AdmissionRound = {
  /** ปีการศึกษา (พ.ศ.) */
  year: number;
  isOpen: boolean;
  /** ประกาศรับสมัคร (PDF) */
  pdfUrl: string;
};
