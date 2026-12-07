import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Icon } from "./Icon";
import { IconButton } from "./IconButton";

export type FileListItemProps = Omit<HTMLAttributes<HTMLLIElement>, "children"> & {
  name: string;
  /** บรรทัดรอง เช่น "JPG · 820 KB · การชำระเงิน" */
  meta?: ReactNode;
  /** URL ของไฟล์ (ไม่มี = ไม่แสดงปุ่ม) */
  url?: string;
  /** แสดงปุ่มดาวน์โหลดด้วย (ตั้งต้นมีแค่ปุ่มดู) */
  downloadable?: boolean;
  viewLabel?: string;
  downloadLabel?: string;
};

/** แถวไฟล์แนบ 1 ไฟล์ (Figma A04 / A04d): ไอคอนไฟล์ + ชื่อ + รายละเอียด · ปุ่มดู (แท็บใหม่) · ดาวน์โหลด · ใช้ใน <ul> */
export function FileListItem({
  name,
  meta,
  url,
  downloadable = false,
  viewLabel = "ดูไฟล์",
  downloadLabel = "ดาวน์โหลด",
  className,
  ...rest
}: FileListItemProps) {
  return (
    <li {...rest} className={cx("flex items-center gap-3 border-b border-border py-2 last:border-b-0", className)}>
      <Icon name="file" className="shrink-0 text-text-muted" />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-label text-text" title={name}>
          {name}
        </span>
        {meta && <span className="truncate text-caption text-text-muted">{meta}</span>}
      </div>
      {url && (
        <div className="flex shrink-0 items-center">
          <IconButton icon="eye" label={`${viewLabel} ${name}`} href={url} target="_blank" rel="noopener noreferrer" />
          {downloadable && <IconButton icon="download" label={`${downloadLabel} ${name}`} href={url} download={name} />}
        </div>
      )}
    </li>
  );
}
