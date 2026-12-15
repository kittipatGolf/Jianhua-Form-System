/**
 * ข้อมูลจำลอง (คัดลอกจาก src/mock/data): ตัวเลือกของฟอร์มสมัคร · เนื้อหาหน้าแรก · รอบรับสมัคร
 * ตัวเลือก "อื่นๆ (ระบุ)" ไม่ต้องใส่ในนี้ ช่องเลือกต่อท้ายให้เอง
 */
const opts = (labels) => labels.map((label) => ({ value: label, label }));
const range = (prefix, n) =>
  Array.from({ length: n }, (_, i) => ({ value: `${prefix}${i + 1}`, label: `${prefix}${i + 1}` }));

export const formOptions = {
  // TODO(figma): ค่าชั่วคราว Figma ไม่ได้แสดงรายการตัวเลือก (ดู docs/TODO-design.md ข้อ 10)
  bloodTypes: opts(["A", "B", "AB", "O", "ไม่ทราบ"]),
  ethnicities: opts(["ไทย", "จีน", "พม่า", "ลาว", "กัมพูชา"]),
  nationalities: opts(["ไทย", "จีน", "พม่า", "ลาว", "กัมพูชา"]),
  religions: opts(["พุทธ", "คริสต์", "อิสลาม", "ฮินดู", "ซิกข์", "ไม่นับถือศาสนา"]),
  // TODO(figma): ค่าชั่วคราว รอตัวเลือกจริงของ "รายได้ต่อปี"
  annualIncomes: [
    { value: "lt-100k", label: "ต่ำกว่า 100,000 บาท" },
    { value: "100k-300k", label: "100,000 – 300,000 บาท" },
    { value: "300k-500k", label: "300,001 – 500,000 บาท" },
    { value: "500k-1m", label: "500,001 – 1,000,000 บาท" },
    { value: "gt-1m", label: "มากกว่า 1,000,000 บาท" },
  ],
  // TODO(figma): ค่าชั่วคราว รอตัวเลือกจริง 6 ตัวเลือกจาก Figma node 67:2355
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

export const homeContent = {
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

/** รอบรับสมัคร: ปี 2570 เปิดรับ */
export const rounds = [
  { year: 2570, isOpen: true, openDate: "2026-12-01", closeDate: "2027-01-31", pdfUrl: "/mock/admission-2570.pdf" },
  { year: 2569, isOpen: false, openDate: "2025-12-01", closeDate: "2026-01-31", pdfUrl: "/mock/admission-2569.pdf" },
];

/** บัญชีทดสอบ CMS เฉพาะ mock · ห้ามนำไปแสดงบนหน้า login */
export const adminAccounts = [
  {
    id: "admin-1",
    username: "admin",
    password: "1234",
    displayName: "admin user",
    role: "ผู้ดูแลระบบ",
    active: true,
  },
];
