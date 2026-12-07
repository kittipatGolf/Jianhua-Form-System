import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

export type BreadcrumbItem = { label: ReactNode; href?: string };

export type PageHeaderProps = {
  /** ชื่อโรงเรียน (บรรทัดบน) */
  name: ReactNode;
  /** ชื่อรอง เช่น ชื่อภาษาอังกฤษ (บรรทัดล่าง) */
  subName?: ReactNode;
  /** รูปตราโรงเรียน (สี่เหลี่ยมจัตุรัส แสดงเป็นวงกลม) */
  logoSrc: string;
  /** ลิงก์หน้าแรก (ตั้งต้น "/") */
  homeHref?: string;
  /** ข้อความด้านขวา เช่น "รับสมัครนักเรียนใหม่ ปีการศึกษา 2570" (ซ่อนบนมือถือ) */
  tagline?: ReactNode;
  /** แถบเส้นทางใต้แถบชมพู (ตัวสุดท้ายคือหน้าปัจจุบัน · ซ่อนบนมือถือตาม Figma) */
  breadcrumb?: readonly BreadcrumbItem[];
};

/**
 * ส่วนหัวของเว็บ (Figma "PageHeader" node 55:14 / มือถือ 55:28)
 * แถบ primary: ตรา + ชื่อ 2 บรรทัด (ลิงก์หน้าแรก) · ข้อความขวา → แถบ breadcrumb พื้น inverse
 * หัวเรื่องของแต่ละหน้าอยู่ที่ <PageTitle>
 */
export function PageHeader({ name, subName, logoSrc, homeHref = "/", tagline, breadcrumb }: PageHeaderProps) {
  return (
    <header className="print:hidden">
      <a
        href="#main"
        className="focus-ring sr-only bg-surface px-4 py-2 text-body focus:not-sr-only focus:absolute focus:inset-s-2 focus:top-2"
      >
        ข้ามไปเนื้อหาหลัก
      </a>

      <div className="bg-primary px-page-mobile py-2.5 text-text-on-primary md:px-6 md:py-4">
        <div className="mx-auto flex w-full max-w-content items-center justify-between gap-4">
          <Link href={homeHref} className="focus-ring flex items-center gap-3 rounded-button">
            <Image
              src={logoSrc}
              alt=""
              width={48}
              height={48}
              className="size-9 shrink-0 rounded-pill md:size-12"
            />
            <span className="flex flex-col">
              <span className="text-body-medium md:text-h3">{name}</span>
              {subName && <span className="text-caption">{subName}</span>}
            </span>
          </Link>
          {tagline && <p className="text-label max-md:hidden">{tagline}</p>}
        </div>
      </div>

      {breadcrumb && breadcrumb.length > 0 && (
        <nav aria-label="เส้นทาง" className="bg-inverse px-page-mobile py-2.5 text-text-on-primary max-md:hidden md:px-6">
          <ol className="mx-auto flex w-full max-w-content flex-wrap items-center gap-x-2 text-secondary">
            {breadcrumb.map((item, i) => {
              const last = i === breadcrumb.length - 1;
              return (
                <li key={i} className="flex items-center gap-2">
                  {item.href && !last ? (
                    <Link href={item.href} className="focus-ring rounded-button hover:underline">
                      {item.label}
                    </Link>
                  ) : (
                    <span aria-current={last ? "page" : undefined}>{item.label}</span>
                  )}
                  {!last && <span aria-hidden="true">/</span>}
                </li>
              );
            })}
          </ol>
        </nav>
      )}
    </header>
  );
}
