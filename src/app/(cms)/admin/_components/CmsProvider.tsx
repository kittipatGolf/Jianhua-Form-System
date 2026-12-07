"use client";

import { createContext, useContext } from "react";
import type { AdminUser } from "@/types/admin";

export type CmsContextValue = {
  /** ผู้ใช้ที่เข้าสู่ระบบ (undefined = กำลังโหลด) */
  user: AdminUser | undefined;
  /** ปีการศึกษาที่เลือกใน TopBar (พ.ศ.) */
  year: number;
  /** โหลดตัวเลข Sidebar ใหม่หลังบันทึกงานในหน้าเดิม */
  refreshCounts: () => void;
  /** โหลดรายการและสถานะรอบใน TopBar ใหม่ */
  refreshRounds: () => void;
  /**
   * ชื่อหน้าย่อยท้าย breadcrumb เช่น เลขที่ใบสมัครในหน้ารายละเอียด (null = "…")
   * หน้าที่ตั้งค่าต้องล้างเป็น null ตอน unmount
   */
  setCrumb: (label: string | null) => void;
};

export const CmsContext = createContext<CmsContextValue | null>(null);

/** ผู้ใช้ ปีการศึกษาที่เลือก และตัวตั้งชื่อหน้าย่อยใน breadcrumb สำหรับหน้าใน CMS (ใช้ใต้ CmsShell เท่านั้น) */
export function useCms(): CmsContextValue {
  const value = useContext(CmsContext);
  if (!value) throw new Error("useCms ต้องใช้ใต้ <CmsShell>");
  return value;
}
