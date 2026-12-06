"use client";

import { useSyncExternalStore, type OutputHTMLAttributes } from "react";
import { cx } from "@/lib/cx";
import { calcAge } from "@/lib/date";

const noopSubscribe = () => () => {};
/** true หลัง hydrate บน browser, false ตอน render ฝั่ง server */
const useIsClient = () =>
  useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

export type AgeDisplayProps = Omit<OutputHTMLAttributes<HTMLOutputElement>, "children"> & {
  /** วันเกิด ISO "YYYY-MM-DD" (ค.ศ.) หรือ Date · ว่าง = ยังไม่ได้เลือก */
  birthDate?: string | Date | null;
  /** วันที่ใช้คำนวณอายุ = วันที่สมัคร (ไม่ส่ง = วันนี้) */
  at?: Date;
};

/**
 * แสดงอายุ "x ปี y เดือน" แบบอ่านอย่างเดียว (นับ ณ วันที่สมัคร)
 * คำนวณฝั่ง client เท่านั้น: ก่อน mount และตอนยังไม่มีวันเกิดแสดง "–"
 */
export function AgeDisplay({ birthDate, at, className, ...rest }: AgeDisplayProps) {
  const isClient = useIsClient();

  let text = "–";
  if (isClient && birthDate) {
    const age = calcAge(birthDate, at ?? new Date());
    if (age) text = `${age.years} ปี ${age.months} เดือน`;
  }

  return (
    <output
      aria-live="polite"
      {...rest}
      className={cx(
        "flex w-full min-h-control items-center rounded-input border border-border bg-surface-muted px-3 text-input text-text",
        className,
      )}
    >
      {text}
    </output>
  );
}
