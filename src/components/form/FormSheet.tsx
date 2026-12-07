import { useId, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "@/lib/cx";

export type FormSheetProps = Omit<HTMLAttributes<HTMLElement>, "title"> & {
  /** แถบด้านบนการ์ด เช่น <Stepper> (desktop ติดกับการ์ด · มือถือเว้นระยะและมีขอบซ้ายขวา) */
  header?: ReactNode;
  /** หัวเรื่องของขั้น/หน้า (ไม่ส่ง = ไม่มีส่วนหัว เช่น S11 / S12 ที่หัวเรื่องอยู่ใน PageTitle แล้ว) */
  title?: ReactNode;
  /** คำอธิบายใต้หัวเรื่อง */
  description?: ReactNode;
  /** ส่วนท้ายการ์ด มักเป็น <FooterActionBar> */
  footer?: ReactNode;
  children?: ReactNode;
};

/**
 * การ์ดเนื้อหาของหน้าฟอร์ม (Figma "Template/Form step" › Stepper + Sheet)
 * เส้นบนสีเข้ม 4px · หัวเรื่อง H2 (มือถือ H3) · เนื้อหาเว้นขอบซ้ายขวา 32px (มือถือ 16px) · ส่วนท้าย
 * เนื้อหาไม่มีระยะบนล่างให้ ใส่เองตามหน้า (เช่น FormRow มีระยะในตัวแล้ว)
 */
export function FormSheet({
  header,
  title,
  description,
  footer,
  children,
  className,
  ...rest
}: FormSheetProps) {
  const titleId = useId();
  return (
    <div className={cx("flex flex-col gap-4 md:gap-0", className)}>
      {header && <div className="px-page-mobile pt-1 md:p-0">{header}</div>}
      <section
        {...rest}
        aria-labelledby={title ? titleId : undefined}
        className="flex flex-col border border-border bg-surface rounded-card"
      >
        <div aria-hidden="true" className="h-1 bg-inverse" />
        {title ? (
          <header className="flex flex-col gap-1 px-module-mobile pt-4 pb-3 md:px-module md:pt-7 md:pb-5">
            <h2 id={titleId} className="text-h3 text-text md:text-h2">
              {title}
            </h2>
            {description && <p className="text-secondary text-text-muted">{description}</p>}
          </header>
        ) : (
          <div className="pt-4 md:pt-7" />
        )}
        <div className="px-module-mobile md:px-module">{children}</div>
        {footer}
      </section>
    </div>
  );
}
