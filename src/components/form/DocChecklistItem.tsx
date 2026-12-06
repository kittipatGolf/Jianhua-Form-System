import type { LiHTMLAttributes, ReactNode } from "react";
import { Icon } from "@/components/ui";
import { cx } from "@/lib/cx";

export type DocChecklistItemProps = Omit<LiHTMLAttributes<HTMLLIElement>, "title"> & {
  /** ชื่อเอกสาร */
  title: ReactNode;
  /** "required" = ป้าย "บังคับ" (primary-subtle / primary-text) · "optional" = ป้าย "ถ้ามี" (surface-muted / text-muted) */
  tag: "required" | "optional";
  /** คำอธิบายเพิ่ม เช่น จำนวนชุด หรือเงื่อนไข */
  description?: ReactNode;
};

const TAG = {
  required: { text: "บังคับ", className: "bg-primary-subtle text-primary-text" },
  optional: { text: "ถ้ามี", className: "bg-surface-muted text-text-muted" },
} as const;

/** รายการเอกสารที่ต้องเตรียม (Figma "DocChecklistItem" node 53:534): ใช้ภายใน <ul> */
export function DocChecklistItem({
  title,
  tag,
  description,
  className,
  ...rest
}: DocChecklistItemProps) {
  return (
    <li
      {...rest}
      className={cx("flex items-center gap-3 border-b border-border bg-surface px-4 py-3", className)}
    >
      <Icon name="file" className="shrink-0 text-text-muted" />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-body text-text">{title}</span>
        {description && <span className="text-secondary text-text-muted">{description}</span>}
      </div>
      <span className={cx("shrink-0 rounded-pill px-2.5 py-0.5 text-label whitespace-nowrap", TAG[tag].className)}>
        {TAG[tag].text}
      </span>
    </li>
  );
}
