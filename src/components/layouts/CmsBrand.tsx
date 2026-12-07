import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

export type CmsBrandProps = {
  /** ชื่อโรงเรียน (บรรทัดบน) */
  name: ReactNode;
  /** ชื่อรอง เช่น ชื่อภาษาอังกฤษ */
  subName?: ReactNode;
  /** รูปตราโรงเรียน */
  logoSrc: string;
  /** ลิงก์ (ไม่ส่ง = ไม่เป็นลิงก์) */
  href?: string;
  className?: string;
};

/** แถบตราโรงเรียนพื้น primary ของ CMS (Figma "Brand" ใน CMS/Sidebar และหน้าเข้าสู่ระบบ) */
export function CmsBrand({ name, subName, logoSrc, href, className }: CmsBrandProps) {
  const body = (
    <>
      <Image src={logoSrc} alt="" width={48} height={48} className="size-12 shrink-0 rounded-pill" />
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-h3">{name}</span>
        {subName && <span className="truncate text-caption">{subName}</span>}
      </span>
    </>
  );
  const boxClass = cx("flex items-center gap-3 bg-primary text-text-on-primary", className);
  return href ? (
    <Link href={href} className={cx(boxClass, "focus-ring")}>
      {body}
    </Link>
  ) : (
    <div className={boxClass}>{body}</div>
  );
}
