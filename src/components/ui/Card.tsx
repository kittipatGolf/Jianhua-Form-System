import { useId, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "@/lib/cx";

export type CardProps = Omit<HTMLAttributes<HTMLElement>, "title"> & {
  /** หัวการ์ด (มีเส้นคั่นใต้หัว) · ไม่ส่ง = การ์ดไม่มีหัว */
  title?: ReactNode;
  /** ด้านขวาของหัวการ์ด เช่น StatusBadge หรือลิงก์ "ดูทั้งหมด" */
  actions?: ReactNode;
  /** ระดับหัวเรื่อง (ตั้งต้น h2) */
  headingLevel?: "h2" | "h3";
  /** class ของส่วนเนื้อหา (ตั้งต้นไม่มี padding: ตาราง/รายการชิดขอบได้) */
  bodyClassName?: string;
};

/** การ์ดพื้นขาวมีเส้นขอบของ CMS · หัวการ์ด px-5 py-4 + เส้นคั่น (Figma A02 / A04) */
export function Card({
  title,
  actions,
  headingLevel: Heading = "h2",
  bodyClassName,
  className,
  children,
  ...rest
}: CardProps) {
  const headingId = useId();
  return (
    <section
      {...rest}
      aria-labelledby={title ? headingId : rest["aria-labelledby"]}
      className={cx("flex flex-col border border-border bg-surface rounded-card", className)}
    >
      {title && (
        <header className="flex min-h-14 items-center justify-between gap-3 border-b border-border px-5 py-4">
          <Heading id={headingId} className="text-body-medium text-text">
            {title}
          </Heading>
          {actions && <div className="flex shrink-0 items-center gap-3">{actions}</div>}
        </header>
      )}
      <div className={cx("flex min-w-0 flex-1 flex-col", bodyClassName)}>{children}</div>
    </section>
  );
}
