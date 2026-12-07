import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Skeleton } from "./Skeleton";

export type StatCardProps = HTMLAttributes<HTMLDivElement> & {
  /** ชื่อตัวเลข เช่น "ใบสมัครทั้งหมด" */
  label: ReactNode;
  /** ตัวเลข เช่น 128 · loading = แสดงโครงร่างแทน */
  value?: ReactNode;
  /** บรรทัดเล็กใต้ตัวเลข เช่น "+8 ใบใน 7 วันล่าสุด" */
  meta?: ReactNode;
  loading?: boolean;
};

/** การ์ดตัวเลขสรุปของ CMS (Figma "CMS/StatCard" · ราว 268×128) */
export function StatCard({ label, value, meta, loading = false, className, ...rest }: StatCardProps) {
  return (
    <div
      {...rest}
      aria-busy={loading || undefined}
      className={cx("flex flex-col gap-1 border border-border bg-surface p-5 rounded-card", className)}
    >
      <span className="text-secondary text-text-muted">{label}</span>
      {loading ? (
        <>
          <Skeleton className="my-2 h-8 w-20" />
          <Skeleton className="h-3 w-3/4" />
        </>
      ) : (
        <>
          <span className="text-display tabular-nums text-text">{value}</span>
          {meta && <span className="text-caption text-text-muted">{meta}</span>}
        </>
      )}
    </div>
  );
}
