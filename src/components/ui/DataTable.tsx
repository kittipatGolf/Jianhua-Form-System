"use client";

import Link from "next/link";
import type { MouseEvent, ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Skeleton } from "./Skeleton";

/** ชนิดเซลล์ตาม Figma "CMS/Table/Cell" */
export type DataTableCellVariant = "text" | "strong" | "link" | "muted";

export type DataTableColumn<T> = {
  key: string;
  /** หัวคอลัมน์ · คอลัมน์ปุ่มไม่มีหัว ให้ส่ง srHeader แทน */
  header?: ReactNode;
  /** หัวคอลัมน์สำหรับ screen reader อย่างเดียว (คอลัมน์ที่ไม่มีหัว) */
  srHeader?: string;
  /** ความกว้าง (class ของ Tailwind เช่น "w-42") */
  width?: string;
  /** ตั้งต้น "text" */
  variant?: DataTableCellVariant;
  align?: "start" | "end";
  /** ใส่ลิงก์ (next/link) ให้ค่าในเซลล์ · ใช้กับ variant "link" */
  href?: (row: T) => string;
  render: (row: T) => ReactNode;
};

export type DataTableProps<T> = {
  columns: readonly DataTableColumn<T>[];
  rows: readonly T[];
  rowKey: (row: T) => string;
  /** คลิกแถว (ยกเว้นคลิกที่ลิงก์/ปุ่มในแถว) เช่น เปิดหน้ารายละเอียด · ผู้ใช้คีย์บอร์ดใช้ลิงก์ในแถวแทน */
  onRowClick?: (row: T) => void;
  /** คำอธิบายตาราง (ซ่อนไว้สำหรับ screen reader) */
  caption?: string;
  loading?: boolean;
  /** จำนวนแถวโครงร่างตอน loading (ตั้งต้น 5) */
  loadingRows?: number;
  /** แสดงแทนแถวเมื่อไม่มีข้อมูล เช่น <EmptyState> */
  empty?: ReactNode;
  className?: string;
};

const VARIANT_CLASS: Record<DataTableCellVariant, string> = {
  text: "text-secondary text-text",
  strong: "text-label text-text",
  link: "text-label text-primary-text",
  muted: "text-secondary text-text-muted",
};

/** ตารางข้อมูลของ CMS (Figma "CMS/Table"): หัวสูง 44 พื้นเทา · แถวสูง 56 มีเส้นคั่น */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  onRowClick,
  caption,
  loading = false,
  loadingRows = 5,
  empty,
  className,
}: DataTableProps<T>) {
  const handleRowClick = (row: T) => (e: MouseEvent<HTMLTableRowElement>) => {
    if (!onRowClick || (e.target as HTMLElement).closest("a, button, input, label")) return;
    // เลือกข้อความในแถวอยู่ ไม่ใช่การคลิก
    if (window.getSelection()?.toString()) return;
    onRowClick(row);
  };

  const showEmpty = !loading && rows.length === 0 && empty;

  return (
    <div className={cx("overflow-x-auto", className)}>
      <table className="w-full border-collapse" aria-busy={loading || undefined}>
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr className="h-control bg-surface-muted">
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={cx(
                  "px-4 text-label whitespace-nowrap text-text-muted",
                  col.align === "end" ? "text-end" : "text-start",
                  col.width,
                )}
              >
                {col.header ?? (col.srHeader && <span className="sr-only">{col.srHeader}</span>)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading &&
            Array.from({ length: loadingRows }, (_, i) => (
              <tr key={i} className="h-14 border-b border-border last:border-b-0">
                {columns.map((col) => (
                  <td key={col.key} className="px-4">
                    <Skeleton className="w-3/4" />
                  </td>
                ))}
              </tr>
            ))}
          {!loading &&
            rows.map((row) => (
              <tr
                key={rowKey(row)}
                onClick={onRowClick && handleRowClick(row)}
                className={cx(
                  "h-14 border-b border-border last:border-b-0",
                  onRowClick && "cursor-pointer hover:bg-surface-muted",
                )}
              >
                {columns.map((col) => {
                  const content = col.render(row);
                  return (
                    <td
                      key={col.key}
                      className={cx(
                        "px-4 py-2",
                        VARIANT_CLASS[col.variant ?? "text"],
                        col.align === "end" && "text-end",
                        col.width,
                      )}
                    >
                      {col.href ? (
                        <Link href={col.href(row)} className="focus-ring rounded-button hover:underline">
                          {content}
                        </Link>
                      ) : (
                        content
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          {showEmpty && (
            <tr>
              <td colSpan={columns.length}>{empty}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
