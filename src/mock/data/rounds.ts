import type { AdmissionRound } from "@/types/round";

/** รอบรับสมัคร (mock): ปี 2570 เปิดรับ */
export const rounds: AdmissionRound[] = [
  { year: 2570, isOpen: true, pdfUrl: "/mock/admission-2570.pdf" },
  { year: 2569, isOpen: false, pdfUrl: "/mock/admission-2569.pdf" },
];
