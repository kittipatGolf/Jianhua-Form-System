/**
 * ตัวเลือกของฟอร์มสมัคร (mock): ภายหลังจะดึงจาก backend ผ่าน src/api/options.ts
 * ตัวเลือก "อื่นๆ (ระบุ)" ไม่ต้องใส่ในนี้ SelectWithOther / RadioWithOther ต่อท้ายให้
 */
import type { FormOptions, Option } from "@/types/content";

const opts = (labels: string[]): Option[] => labels.map((label) => ({ value: label, label }));

const range = (prefix: string, n: number): Option[] =>
  Array.from({ length: n }, (_, i) => ({ value: `${prefix}${i + 1}`, label: `${prefix}${i + 1}` }));

export const formOptions: FormOptions = {
  // TODO(figma): ค่าชั่วคราว Figma ไม่ได้แสดงรายการตัวเลือก (ดู docs/TODO-design.md ข้อ 10)
  bloodTypes: opts(["A", "B", "AB", "O", "ไม่ทราบ"]),
  ethnicities: opts(["ไทย", "จีน", "พม่า", "ลาว", "กัมพูชา"]),
  nationalities: opts(["ไทย", "จีน", "พม่า", "ลาว", "กัมพูชา"]),
  religions: opts(["พุทธ", "คริสต์", "อิสลาม", "ฮินดู", "ซิกข์", "ไม่นับถือศาสนา"]),

  // TODO(figma): ค่าชั่วคราว รอตัวเลือกจริงของ "รายได้ต่อปี" (ดู docs/TODO-design.md)
  annualIncomes: [
    { value: "lt-100k", label: "ต่ำกว่า 100,000 บาท" },
    { value: "100k-300k", label: "100,000 – 300,000 บาท" },
    { value: "300k-500k", label: "300,001 – 500,000 บาท" },
    { value: "500k-1m", label: "500,001 – 1,000,000 บาท" },
    { value: "gt-1m", label: "มากกว่า 1,000,000 บาท" },
  ],

  // TODO(figma): ค่าชั่วคราว รอตัวเลือกจริง 6 ตัวเลือกจาก Figma node 67:2355 (ดู docs/TODO-design.md)
  parentsStatuses: [
    { value: "together", label: "อยู่ด้วยกัน" },
    { value: "separated", label: "แยกกันอยู่" },
    { value: "divorced", label: "หย่าร้าง" },
    { value: "father-deceased", label: "บิดาถึงแก่กรรม" },
    { value: "mother-deceased", label: "มารดาถึงแก่กรรม" },
    { value: "both-deceased", label: "บิดาและมารดาถึงแก่กรรม" },
  ],

  lifeStatuses: [
    { value: "alive", label: "มีชีวิตอยู่" },
    { value: "deceased", label: "เสียชีวิต" },
  ],

  guardianRelations: [
    { value: "father", label: "บิดา" },
    { value: "mother", label: "มารดา" },
  ],

  gradeLevels: [
    { value: "pre-kindergarten", label: "เตรียมอนุบาล", grades: [] },
    { value: "kindergarten", label: "อนุบาล", grades: range("อ.", 3) },
    { value: "primary", label: "ประถมศึกษา", grades: range("ป.", 6) },
    { value: "secondary", label: "มัธยมศึกษา", grades: range("ม.", 6) },
  ],
};
