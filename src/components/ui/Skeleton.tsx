import type { HTMLAttributes } from "react";
import { cx } from "@/lib/cx";

export type SkeletonProps = HTMLAttributes<HTMLDivElement> & {
  /**
   * "line" = บรรทัดข้อความ · "field" = ป้าย + ช่องกรอก · "card" = กล่องเนื้อหาหลายบรรทัด
   * ตั้งต้น "line"
   */
  type?: "line" | "field" | "card";
};

const bone = "animate-pulse bg-surface-muted motion-reduce:animate-none";

/** โครงร่างระหว่างโหลดข้อมูล (ซ่อนจาก screen reader ให้ใส่ aria-busy ที่ส่วนที่กำลังโหลดแทน) */
export function Skeleton({ type = "line", className, ...rest }: SkeletonProps) {
  if (type === "field") {
    return (
      <div {...rest} aria-hidden="true" className={cx("flex flex-col gap-2", className)}>
        <div className={cx(bone, "h-4 w-1/3 rounded-button")} />
        <div className={cx(bone, "h-control w-full rounded-input")} />
      </div>
    );
  }
  if (type === "card") {
    return (
      <div
        {...rest}
        aria-hidden="true"
        className={cx("flex flex-col gap-3 border border-border bg-surface p-5 rounded-card", className)}
      >
        <div className={cx(bone, "h-6 w-1/2 rounded-button")} />
        <div className={cx(bone, "h-4 w-full rounded-button")} />
        <div className={cx(bone, "h-4 w-full rounded-button")} />
        <div className={cx(bone, "h-4 w-2/3 rounded-button")} />
      </div>
    );
  }
  return (
    <div {...rest} aria-hidden="true" className={cx(bone, "h-4 w-full rounded-button", className)} />
  );
}
