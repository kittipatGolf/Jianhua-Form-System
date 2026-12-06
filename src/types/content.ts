/** เนื้อหาหน้าแรก (S01) ที่ดึงจาก backend */
export type HomeContent = {
  title: string;
  intro: string;
  announcements: { id: string; title: string; body: string; date: string }[];
};

/** ตัวเลือกของ Select / Radio */
export type Option = { value: string; label: string };

/** ระดับชั้นและชั้นย่อย (เตรียมอนุบาลไม่มีชั้นย่อย = grades ว่าง) */
export type GradeLevelOption = Option & { grades: Option[] };

/** ตัวเลือกทั้งหมดของฟอร์มสมัคร */
export type FormOptions = {
  bloodTypes: Option[];
  ethnicities: Option[];
  nationalities: Option[];
  religions: Option[];
  annualIncomes: Option[];
  parentsStatuses: Option[];
  gradeLevels: GradeLevelOption[];
};
