import { useId, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "@/lib/cx";

export type SectionCardProps = Omit<HTMLAttributes<HTMLElement>, "title"> & {
  /** เลขลำดับหัวข้อ (ไม่ส่ง = ไม่แสดงเลข) */
  no?: number;
  /** ชื่อหัวข้อ */
  title: ReactNode;
  /** คำอธิบายใต้หัวข้อ */
  description?: ReactNode;
  children?: ReactNode;
};

/** การ์ดกลุ่มฟอร์ม: หัวเป็นแถบสี primary-subtle มีเลขลำดับ เนื้อหาเว้นขอบ 32px (มือถือ 16px) */
export function SectionCard({
  no,
  title,
  description,
  children,
  className,
  ...rest
}: SectionCardProps) {
  const titleId = useId();
  return (
    <section
      {...rest}
      aria-labelledby={titleId}
      className={cx("border border-border bg-surface rounded-card", className)}
    >
      <header className="flex items-center gap-3 bg-primary-subtle px-module-mobile py-3 md:px-module">
        {no !== undefined && (
          <span
            aria-hidden="true"
            className="grid size-8 shrink-0 place-items-center rounded-pill bg-primary text-body-medium text-text-on-primary"
          >
            {no}
          </span>
        )}
        <div className="flex min-w-0 flex-col">
          <h2 id={titleId} className="text-h3 text-text">
            {no !== undefined && <span className="sr-only">{no}. </span>}
            {title}
          </h2>
          {description && <p className="text-secondary text-text-muted">{description}</p>}
        </div>
      </header>
      <div className="p-module-mobile md:p-module">{children}</div>
    </section>
  );
}
