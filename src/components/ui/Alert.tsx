import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Icon, type IconName } from "./Icon";

export type AlertType = "info" | "warning" | "error" | "success";

/** box = พื้น + เส้นซ้าย · accent = สีไอคอนและหัวข้อ · text = สีเนื้อหา */
const TYPE_META: Record<AlertType, { box: string; accent: string; text: string; icon: IconName }> = {
  info: { box: "bg-info-bg border-info", accent: "text-info", text: "text-text", icon: "info" },
  warning: {
    box: "bg-warning-bg border-warning-text",
    accent: "text-warning-text",
    text: "text-warning-text",
    icon: "alert-circle",
  },
  error: { box: "bg-danger-bg border-danger", accent: "text-danger", text: "text-text", icon: "x-circle" },
  success: { box: "bg-success-bg border-success", accent: "text-success", text: "text-text", icon: "check-circle" },
};

export type AlertProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  /** ชนิดของข้อความ (ตั้งต้น "info") */
  type?: AlertType;
  /** หัวข้อ (ตัวหนา) */
  title?: ReactNode;
  /** เนื้อหา */
  children?: ReactNode;
};

/**
 * กล่องข้อความแจ้งเตือนในหน้า (Figma "Alert" node 52:379): เส้นซ้าย 4px + ไอคอนในวงกลมขาว
 * type="error" ใช้ role="alert" (อ่านทันที) ชนิดอื่นใช้ role="status"
 */
export function Alert({ type = "info", title, children, className, ...rest }: AlertProps) {
  const meta = TYPE_META[type];
  return (
    <div
      role={type === "error" ? "alert" : "status"}
      {...rest}
      className={cx("flex items-start gap-3.5 border-l-accent py-4 ps-5 pe-6 text-body", meta.box, className)}
    >
      <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-pill bg-surface">
        <Icon name={meta.icon} className={meta.accent} />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5 pt-1">
        {title && <p className={cx("text-body-medium", meta.accent)}>{title}</p>}
        {children && <div className={meta.text}>{children}</div>}
      </div>
    </div>
  );
}
