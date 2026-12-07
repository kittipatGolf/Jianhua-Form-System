"use client";

import Link from "next/link";
import { useId, useState, type ReactNode } from "react";
import { Icon } from "@/components/ui";
import { cx } from "@/lib/cx";

export type ReviewSectionProps = {
  /** หัวข้อ เช่น "ขั้นที่ 1 · ข้อมูลทั่วไป" */
  title: ReactNode;
  /** ลิงก์ "แก้ไข" กลับไปขั้นนั้น (ไม่ส่ง = ไม่แสดง เช่น ตอนพิมพ์) */
  editHref?: string;
  /** ข้อความลิงก์แก้ไข (ตั้งต้น "แก้ไข") */
  editLabel?: string;
  /** เปิดอยู่ตอนเริ่ม (ตั้งต้น true) */
  defaultOpen?: boolean;
  /** false = เปิดตลอด ไม่มีปุ่มพับ (ใช้ตอนพิมพ์) */
  collapsible?: boolean;
  children?: ReactNode;
  className?: string;
};

/**
 * กลุ่มสรุปข้อมูลแบบพับได้ (Figma S10 ReviewSummary): หัวข้อ · ลิงก์ "แก้ไข" · ลูกศรพับ/กาง
 * วางต่อกันได้หลายกลุ่ม มีเส้นคั่นใต้แต่ละกลุ่ม · เนื้อหาใช้ <ReviewList>
 */
export function ReviewSection({
  title,
  editHref,
  editLabel = "แก้ไข",
  defaultOpen = true,
  collapsible = true,
  children,
  className,
}: ReviewSectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();
  const expanded = !collapsible || open;
  const toggle = () => setOpen((v) => !v);

  return (
    <section className={cx("border-b border-border py-4 md:py-5", className)}>
      <div className="flex items-center gap-4">
        <h3 className="min-w-0 flex-1 text-body-medium text-text">
          {collapsible ? (
            <button
              type="button"
              onClick={toggle}
              aria-expanded={expanded}
              aria-controls={contentId}
              className="focus-ring w-full text-start"
            >
              {title}
            </button>
          ) : (
            title
          )}
        </h3>
        {editHref && (
          <Link href={editHref} className="focus-ring text-body-medium text-primary-text hover:underline">
            {editLabel}
          </Link>
        )}
        {collapsible && (
          // ปุ่มลูกศรซ้ำกับปุ่มหัวข้อ: ให้กดได้ด้วยเมาส์ แต่ไม่อยู่ในลำดับ tab
          <button type="button" tabIndex={-1} aria-hidden="true" onClick={toggle} className="text-text-muted">
            <Icon name="chevron-down" className={cx("transition-transform", expanded && "rotate-180")} />
          </button>
        )}
      </div>
      <div id={contentId} hidden={!expanded} className="pt-3">
        {children}
      </div>
    </section>
  );
}

export type ReviewItem = {
  label: ReactNode;
  /** ค่าที่จัดรูปแล้ว · ว่าง (undefined, null, "") แสดง "–" */
  value?: ReactNode;
};

export type ReviewListProps = {
  /** หัวข้อย่อยในกลุ่ม เช่น "บิดา" */
  heading?: ReactNode;
  items: readonly ReviewItem[];
  className?: string;
};

const isEmpty = (v: ReactNode) => v === undefined || v === null || v === "" || v === false;

/** รายการ ป้าย–ค่า ในกลุ่มสรุป: ป้ายซ้าย 260px (มือถือป้ายอยู่บน) */
export function ReviewList({ heading, items, className }: ReviewListProps) {
  return (
    <div className={cx("flex flex-col gap-2", className)}>
      {heading && <h4 className="pt-2 text-body-medium text-text">{heading}</h4>}
      <dl className="flex flex-col gap-2">
        {items.map((item, i) => (
          <div key={i} className="flex flex-col gap-0.5 md:flex-row md:gap-6">
            <dt className="text-secondary text-text-muted md:w-form-label md:shrink-0">{item.label}</dt>
            <dd className="min-w-0 text-body text-text break-words">{isEmpty(item.value) ? "–" : item.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
