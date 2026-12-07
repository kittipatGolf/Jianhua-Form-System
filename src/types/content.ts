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

/** ตัวเลือกที่ value ผูกกับเงื่อนไขในฟอร์ม (backend ต้องส่ง value ตามนี้ แก้ได้เฉพาะ label) */
export type TypedOption<V extends string> = { value: V; label: string };

/** ตัวเลือกทั้งหมดของฟอร์มสมัคร · ตัวเลือก "อื่นๆ (ระบุ)" ไม่อยู่ในนี้ (component ต่อท้ายให้) */
export type FormOptions = {
  bloodTypes: Option[];
  ethnicities: Option[];
  nationalities: Option[];
  religions: Option[];
  annualIncomes: Option[];
  parentsStatuses: Option[];
  gradeLevels: GradeLevelOption[];
  /** สถานภาพบิดา/มารดา: มีชีวิตอยู่ / เสียชีวิต (Figma 137:6314) */
  lifeStatuses: TypedOption<"alive" | "deceased">[];
  /** ผู้ปกครองเกี่ยวข้องกับนักเรียนในฐานะ: บิดา / มารดา (Figma 137:6314) */
  guardianRelations: TypedOption<"father" | "mother">[];
};
