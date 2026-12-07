"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Input } from "./Input";
import { Select, type SelectOption } from "./Select";

export type FilterBarSelect = {
  key: string;
  /** ชื่อของตัวกรองสำหรับ screen reader เช่น "สถานะ" */
  label: string;
  /** ตัวเลือก "ทั้งหมด" (value "") เช่น "ทุกสถานะ" */
  allLabel: string;
  options: readonly SelectOption[];
  /** "" = ทั้งหมด */
  value: string;
  searchable?: boolean;
};

export type FilterBarProps = Omit<HTMLAttributes<HTMLDivElement>, "onChange"> & {
  search: {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    /** ชื่อของช่องค้นหาสำหรับ screen reader */
    label: string;
    /** ตั้งต้นแสดงไอคอนค้นหา */
    showIcon?: boolean;
  };
  filters: readonly FilterBarSelect[];
  onFilterChange: (key: string, value: string) => void;
  /** ส่วนท้ายแถว เช่น ปุ่มล้างตัวกรอง */
  extra?: ReactNode;
};

/** แถบค้นหาและกรองรายการของ CMS (Figma "CMS/FilterBar"): ช่องค้นหายืดเต็มที่เหลือ · ตัวกรองกว้าง 200 */
export function FilterBar({ search, filters, onFilterChange, extra, className, ...rest }: FilterBarProps) {
  return (
    <div
      {...rest}
      role="search"
      className={cx("flex flex-wrap items-center gap-3 border border-border bg-surface p-4 rounded-card", className)}
    >
      <div className="min-w-60 flex-1">
        <Input
          type="search"
          iconLeft={search.showIcon === false ? undefined : "search"}
          aria-label={search.label}
          placeholder={search.placeholder}
          value={search.value}
          onChange={(e) => search.onChange(e.target.value)}
        />
      </div>
      {filters.map((filter) => (
        <div key={filter.key} className="w-50">
          <Select
            aria-label={filter.label}
            options={[{ value: "", label: filter.allLabel }, ...filter.options]}
            value={filter.value}
            searchable={filter.searchable}
            onChange={(value) => onFilterChange(filter.key, value)}
          />
        </div>
      ))}
      {extra}
    </div>
  );
}
