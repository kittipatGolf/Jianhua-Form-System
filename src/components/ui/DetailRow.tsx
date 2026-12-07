import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/cx";

export type DetailListProps = HTMLAttributes<HTMLDListElement>;

/** รายการ ป้าย–ค่า (<dl>) ของ DetailRow · เว้นขอบซ้ายขวา 20 ให้ตรงกับหัวการ์ด */
export function DetailList({ className, ...rest }: DetailListProps) {
  return <dl {...rest} className={cx("flex flex-col px-5", className)} />;
}

export type DetailRowProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  label: ReactNode;
  /** ค่าว่าง (undefined / null / "") แสดง "—" */
  value?: ReactNode;
};

/** แถว ป้าย–ค่า ในหน้ารายละเอียดของ CMS (Figma "CMS/DetailRow"): ป้ายกว้าง 216 · มีเส้นคั่น · ใช้ใน <DetailList> */
export function DetailRow({ label, value, className, ...rest }: DetailRowProps) {
  const empty = value === undefined || value === null || value === "";
  return (
    <div
      {...rest}
      className={cx("flex flex-col gap-1 border-b border-border py-3 last:border-b-0 md:flex-row md:gap-4", className)}
    >
      <dt className="shrink-0 text-secondary text-text-muted md:w-detail-label">{label}</dt>
      <dd className={cx("min-w-0 flex-1 text-body break-words", empty ? "text-text-muted" : "text-text")}>
        {empty ? "—" : value}
      </dd>
    </div>
  );
}
