import type { PersonName } from "@/types/application";
import { OTHER_VALUE } from "./data/prefixes";

/** ชื่อเต็ม เช่น "นาย สมชาย ใจดี" · คำนำหน้า "อื่นๆ" ใช้ค่าที่ระบุ · ช่องว่างถูกข้าม */
export function formatPersonName(name: Partial<PersonName> | null | undefined): string {
  if (!name) return "";
  const prefix = name.prefix === OTHER_VALUE ? name.prefixOther : name.prefix;
  return [prefix, name.firstName, name.lastName]
    .map((s) => s?.trim())
    .filter(Boolean)
    .join(" ");
}
