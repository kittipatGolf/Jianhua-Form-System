import type { AdmissionRound } from "@/types/round";

/** รอบรับสมัคร (mock): ปี 2570 เปิดรับ */
export const rounds: AdmissionRound[] = [
  { year: 2570, isOpen: true, openDate: "2026-12-01", closeDate: "2027-01-31", pdfUrl: "/mock/admission-2570.pdf" },
  { year: 2569, isOpen: false, openDate: "2025-12-01", closeDate: "2026-01-31", pdfUrl: "/mock/admission-2569.pdf" },
];
