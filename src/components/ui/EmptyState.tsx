import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Button } from "./Button";
import { Icon, type IconName } from "./Icon";

export type EmptyStateProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  /** ไอคอนในวงกลมเทา (ตั้งต้น "inbox") */
  icon?: IconName;
  title: ReactNode;
  text?: ReactNode;
  /** ปุ่ม primary ใต้ข้อความ เช่น "ล้างตัวกรอง" · ส่ง href = ลิงก์ */
  action?: { label: ReactNode; onClick?: () => void; href?: string };
};

/** ไม่มีข้อมูล / ค้นหาไม่เจอ (Figma "CMS/EmptyState") */
export function EmptyState({ icon = "inbox", title, text, action, className, ...rest }: EmptyStateProps) {
  return (
    <div {...rest} className={cx("flex flex-col items-center gap-3 px-5 py-12 text-center", className)}>
      <span className="flex size-14 items-center justify-center rounded-pill bg-surface-muted text-text-muted">
        <Icon name={icon} size="lg" />
      </span>
      <div className="flex flex-col gap-1">
        <p className="text-body-medium text-text">{title}</p>
        {text && <p className="text-secondary text-text-muted">{text}</p>}
      </div>
      {action &&
        (action.href ? (
          <Button href={action.href} className="mt-2">
            {action.label}
          </Button>
        ) : (
          <Button onClick={action.onClick} className="mt-2">
            {action.label}
          </Button>
        ))}
    </div>
  );
}
