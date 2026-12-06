import type { HTMLAttributes } from "react";
import { cx } from "@/lib/cx";

export type PageContainerProps = HTMLAttributes<HTMLDivElement>;

/**
 * กรอบเนื้อหากว้างสุด 1200px กลางจอ · เว้นท้ายหน้า 96px (มือถือ 24px) ตาม Figma
 * มือถือไม่เว้นขอบซ้ายขวา (การ์ดฟอร์มกว้างเต็มจอ) ส่วนที่ต้องเว้นขอบให้ใส่ px-page-mobile เอง
 */
export function PageContainer({ className, ...rest }: PageContainerProps) {
  return <div {...rest} className={cx("mx-auto w-full max-w-content pb-6 md:px-6 md:pb-24", className)} />;
}
