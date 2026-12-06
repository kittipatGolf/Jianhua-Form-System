import type { HTMLAttributes } from "react";
import type { ApplicationStatus } from "@/types/application";
import { cx } from "@/lib/cx";
import { Icon, type IconName } from "./Icon";

export type BadgeTone = "neutral" | "muted" | "primary" | "success" | "warning" | "danger";

/** พื้น + ตัวอักษร (จุดนำหน้าใช้สีเดียวกับตัวอักษร) · primary ใช้ primary-text ไม่ใช้ #ff5b8d เป็นสีตัวอักษร */
const TONE_CLASS: Record<BadgeTone, string> = {
  neutral: "bg-surface-muted text-text",
  muted: "bg-surface-muted text-text-muted",
  primary: "bg-primary-subtle text-primary-text",
  success: "bg-success-bg text-success",
  warning: "bg-warning-bg text-warning-text",
  danger: "bg-danger-bg text-danger",
};

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  /**
   * สีของป้าย (ตั้งต้น "neutral")
   * neutral = พื้นเทา ตัวอักษร/จุดสี text · muted = พื้นเทา ตัวอักษร/จุดสี text-muted
   * primary · success · warning · danger = พื้นอ่อน + ตัวอักษร/จุดสีเข้มของโทนนั้น
   */
  tone?: BadgeTone;
  /** ไอคอนแทนจุดสีนำหน้า (ไม่ส่ง = แสดงจุดสี) */
  icon?: IconName;
  /** แสดงจุดสีนำหน้า (ตั้งต้น true · ไม่มีผลเมื่อส่ง icon) */
  dot?: boolean;
  /** "md" ตัวอักษร 14px (ตั้งต้น) · "sm" ตัวอักษร 12px เช่น ป้ายในโมดัล */
  size?: "sm" | "md";
};

const SIZE_CLASS = { sm: "px-2 py-1 text-caption", md: "px-2 py-0.5 text-label" } as const;

/** ป้ายสถานะ/หมวดหมู่ขนาดเล็ก มีจุดสีนำหน้าข้อความ */
export function Badge({
  tone = "neutral",
  icon,
  dot = true,
  size = "md",
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      {...rest}
      className={cx(
        "inline-flex items-center gap-1 rounded-button whitespace-nowrap",
        SIZE_CLASS[size],
        TONE_CLASS[tone],
        className,
      )}
    >
      {icon ? (
        <Icon name={icon} size="sm" />
      ) : (
        dot && <span aria-hidden="true" className="size-1.5 shrink-0 rounded-pill bg-current" />
      )}
      {children}
    </span>
  );
}

/** สถานะของ CMS ทั้งหมด */
export type Status =
  | ApplicationStatus
  | "round-draft"
  | "round-open"
  | "round-closed"
  | "form-published"
  | "form-locked";

/**
 * ข้อความและสีของแต่ละสถานะตาม Figma: แหล่งเดียวที่ทั้งฟอร์มและ CMS ใช้ร่วมกัน
 * แก้ถ้อยคำ/สีที่นี่ที่เดียว
 */
export const STATUS_META: Record<Status, { label: string; tone: BadgeTone; icon?: IconName }> = {
  submitted: { label: "ส่งใบสมัครแล้ว", tone: "neutral" },
  "round-draft": { label: "ฉบับร่าง", tone: "muted" },
  "round-closed": { label: "ปิดรับแล้ว", tone: "muted" },
  "slip-pending": { label: "รอตรวจสลิป", tone: "warning" },
  "form-locked": { label: "ล็อกแล้ว (มีผู้สมัคร)", tone: "warning" },
  "slip-approved": { label: "สลิปผ่าน", tone: "success" },
  "round-open": { label: "เปิดรับสมัคร", tone: "success" },
  "form-published": { label: "เผยแพร่แล้ว", tone: "success" },
  "slip-rejected": { label: "สลิปไม่ผ่าน", tone: "danger" },
  "handover-done": { label: "มอบตัวครบ", tone: "primary" },
};

export type StatusBadgeProps = Omit<BadgeProps, "tone" | "children"> & {
  /** สถานะของ CMS: ข้อความและสีมาจาก STATUS_META */
  status: Status;
};

/** ป้ายสถานะของ CMS เช่น <StatusBadge status="slip-pending" /> */
export function StatusBadge({ status, icon, ...rest }: StatusBadgeProps) {
  const meta = STATUS_META[status];
  return (
    <Badge {...rest} tone={meta.tone} icon={icon ?? meta.icon}>
      {meta.label}
    </Badge>
  );
}
