import { clsx, type ClassValue } from "clsx";

/**
 * รวม className แบบมีเงื่อนไข เช่น `cx("base", isActive && "active", className)`
 * ค่า falsy (false, null, undefined, "") จะถูกตัดทิ้ง
 *
 * หมายเหตุ: ไม่ได้ merge class ที่ชนกันของ Tailwind (ไม่มี tailwind-merge)
 * ถ้าต้องการ override ให้ส่ง className ที่ไม่ชนกับ class ตั้งต้นของ component
 */
export function cx(...inputs: ClassValue[]): string {
  return clsx(inputs);
}

export type { ClassValue };
