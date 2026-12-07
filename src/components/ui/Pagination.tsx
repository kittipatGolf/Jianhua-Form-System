import type { HTMLAttributes } from "react";
import { cx } from "@/lib/cx";
import { Icon } from "./Icon";

export type PaginationProps = Omit<HTMLAttributes<HTMLDivElement>, "onChange"> & {
  /** หน้าปัจจุบัน (เริ่ม 1) */
  page: number;
  pageSize: number;
  /** จำนวนรายการทั้งหมด */
  total: number;
  onPageChange: (page: number) => void;
  /** แสดงเลขหน้าและปุ่มก่อน/ถัดไป แม้มีผลลัพธ์เพียงหน้าเดียว */
  showSinglePage?: boolean;
};

type PageSlot = number | "gap";

/** เลขหน้าที่แสดง: หน้าแรก หน้าสุดท้าย และรอบหน้าปัจจุบัน · ช่องว่างแค่ 1 หน้าแสดงเลขแทน "…" */
export function pageSlots(page: number, totalPages: number): PageSlot[] {
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  if (page <= 2) [2, 3].forEach((p) => pages.add(p));
  if (page >= totalPages - 1) [totalPages - 1, totalPages - 2].forEach((p) => pages.add(p));
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
  const slots: PageSlot[] = [];
  sorted.forEach((p, i) => {
    const prev = sorted[i - 1];
    if (prev !== undefined && p - prev === 2) slots.push(prev + 1);
    else if (prev !== undefined && p - prev > 2) slots.push("gap");
    slots.push(p);
  });
  return slots;
}

const PAGE_BUTTON =
  "focus-ring inline-flex size-page-button items-center justify-center rounded-button text-label tabular-nums transition-colors";

/** แบ่งหน้าของ CMS (Figma "CMS/Pagination"): "แสดง 1–20 จาก 128 รายการ" · ‹ 1 2 3 … 7 › */
export function Pagination({ page, pageSize, total, onPageChange, showSinglePage = false, className, ...rest }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, page), totalPages);
  const from = total === 0 ? 0 : (current - 1) * pageSize + 1;
  const to = Math.min(current * pageSize, total);

  return (
    <div {...rest} className={cx("flex flex-wrap items-center justify-between gap-3 px-4 py-3", className)}>
      <p className="text-secondary text-text-muted" aria-live="polite">
        {total === 0 ? "ไม่มีรายการ" : `แสดง ${from}–${to} จาก ${total} รายการ`}
      </p>
      {(totalPages > 1 || (showSinglePage && total > 0)) && (
        <nav aria-label="เลขหน้า">
          <ul className="flex items-center gap-1">
            <li>
              <button
                type="button"
                className={cx(PAGE_BUTTON, "text-text hover:bg-surface-muted disabled:cursor-not-allowed disabled:text-border-field disabled:hover:bg-transparent")}
                disabled={current <= 1}
                onClick={() => onPageChange(current - 1)}
                aria-label="หน้าก่อนหน้า"
              >
                <Icon name="chevron-left" />
              </button>
            </li>
            {pageSlots(current, totalPages).map((slot, i) =>
              slot === "gap" ? (
                <li key={`gap-${i}`} aria-hidden="true" className="px-1 text-secondary text-text-muted">
                  …
                </li>
              ) : (
                <li key={slot}>
                  <button
                    type="button"
                    className={cx(
                      PAGE_BUTTON,
                      slot === current ? "bg-primary text-text-on-primary" : "text-text hover:bg-surface-muted",
                    )}
                    aria-current={slot === current ? "page" : undefined}
                    aria-label={`หน้า ${slot}`}
                    onClick={() => slot !== current && onPageChange(slot)}
                  >
                    {slot}
                  </button>
                </li>
              ),
            )}
            <li>
              <button
                type="button"
                className={cx(PAGE_BUTTON, "text-text hover:bg-surface-muted disabled:cursor-not-allowed disabled:text-border-field disabled:hover:bg-transparent")}
                disabled={current >= totalPages}
                onClick={() => onPageChange(current + 1)}
                aria-label="หน้าถัดไป"
              >
                <Icon name="chevron-right" />
              </button>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}
