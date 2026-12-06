import type { HomeContent } from "@/types/content";

/** เนื้อหาหน้าแรก (mock) */
export const homeContent: HomeContent = {
  title: "รับสมัครนักเรียนใหม่ ปีการศึกษา 2570",
  intro: "สมัครเรียนออนไลน์ได้ตลอด 24 ชั่วโมง กรอกข้อมูล แนบเอกสาร และชำระค่าสมัครได้ในที่เดียว",
  announcements: [
    {
      id: "a1",
      title: "เปิดรับสมัครนักเรียนใหม่",
      body: "ตั้งแต่ระดับเตรียมอนุบาลถึงมัธยมศึกษาปีที่ 6",
      date: "2026-11-01",
    },
  ],
};
