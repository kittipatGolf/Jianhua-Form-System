import type { ReactNode } from "react";

export type SiteFooterItem = {
  label: ReactNode;
  /** ลิงก์ เช่น "tel:034900129" หรือ URL เว็บไซต์ */
  href?: string;
  /** เปิดในแท็บใหม่ (ลิงก์ออกนอกเว็บ) */
  external?: boolean;
};

export type SiteFooterProps = {
  /** ชื่อโรงเรียน (ตัวหนา ด้านซ้าย) */
  brand: ReactNode;
  /** ช่องทางติดต่อด้านขวา คั่นด้วย "·" */
  items: readonly SiteFooterItem[];
};

/**
 * ส่วนท้ายเว็บ (Figma "SiteFooter" node 62:1231 / มือถือ 62:1234): พื้น inverse ตัวอักษรขาว
 * desktop ชื่อซ้าย ช่องทางติดต่อขวา · มือถือเรียงบนลงล่าง
 * ติดล่างจอเพราะ <PublicLayout> ยืดเนื้อหาให้เต็มความสูง
 */
export function SiteFooter({ brand, items }: SiteFooterProps) {
  return (
    <footer className="bg-inverse px-page-mobile py-6 text-text-on-primary md:px-6 print:hidden">
      <div className="mx-auto flex w-full max-w-content flex-col gap-1 md:flex-row md:items-center md:justify-between md:gap-4">
        <p className="text-body-medium">{brand}</p>
        <p className="flex flex-wrap items-center gap-x-1 text-secondary">
          {items.map((item, i) => (
            <span key={i} className="flex items-center gap-1">
              {i > 0 && <span aria-hidden="true">·</span>}
              {item.href ? (
                <a
                  href={item.href}
                  className="focus-ring rounded-button hover:underline"
                  {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  {item.label}
                </a>
              ) : (
                item.label
              )}
            </span>
          ))}
        </p>
      </div>
    </footer>
  );
}
