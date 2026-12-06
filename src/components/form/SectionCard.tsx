import { useId, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "@/lib/cx";

export type SectionCardProps = Omit<HTMLAttributes<HTMLElement>, "title"> & {
  /** เลขลำดับหัวข้อ (ไม่ส่ง = ไม่แสดงเลข) */
  no?: number;
  /** ชื่อหัวข้อ */
  title: ReactNode;
  /** คำอธิบายใต้หัวข้อ */
  description?: ReactNode;
  /**
   * วางใน <FormSheet> (Figma S04/S05): ไม่มีกรอบ · แถบหัวกว้างเต็มการ์ดและเลขเป็นสี่เหลี่ยม
   * เนื้อหาไม่มีระยะเพิ่ม (FormRow มีระยะในตัวแล้ว)
   */
  flush?: boolean;
  children?: ReactNode;
};

/** การ์ดกลุ่มฟอร์ม: หัวเป็นแถบสี primary-subtle มีเลขลำดับ เนื้อหาเว้นขอบ 32px (มือถือ 16px) */
export function SectionCard({
  no,
  title,
  description,
  flush = false,
  children,
  className,
  ...rest
}: SectionCardProps) {
  const titleId = useId();
  return (
    <section
      {...rest}
      aria-labelledby={titleId}
      className={cx(!flush && "border border-border bg-surface rounded-card", className)}
    >
      <header
        className={cx(
          "flex items-center gap-3 bg-primary-subtle px-module-mobile py-3 md:px-module",
          // เนื้อหาของ FormSheet เว้นขอบ module อยู่แล้ว: ดึงแถบออกไปชนขอบการ์ด
          flush && "-mx-module-mobile md:-mx-module",
        )}
      >
        {no !== undefined && (
          <span
            aria-hidden="true"
            className={cx(
              "grid shrink-0 place-items-center bg-primary text-text-on-primary",
              flush ? "size-7 text-label" : "size-8 rounded-pill text-body-medium",
            )}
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
      <div className={flush ? undefined : "p-module-mobile md:p-module"}>{children}</div>
    </section>
  );
}
