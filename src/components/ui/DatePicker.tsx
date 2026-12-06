"use client";

import { forwardRef, useId, useState, type AriaAttributes } from "react";
import { cx } from "@/lib/cx";
import {
  THAI_MONTHS,
  daysInMonth,
  isoToParts,
  partsToISO,
  toBE,
  toCE,
  type DateParts,
} from "@/lib/date-th";
import { content } from "@/lib/content";
import { ErrorText } from "./HelperText";
import { Select, type SelectOption } from "./Select";

type PartialParts = { d?: number; m?: number; y?: number };

export type DatePickerProps = Pick<
  AriaAttributes,
  "aria-describedby" | "aria-labelledby" | "aria-invalid" | "aria-required"
> & {
  /** ค่าวันที่: ISO "YYYY-MM-DD" (ค.ศ.) หรือ {d, m, y} (m = 1–12, y = ค.ศ.) */
  value?: string | DateParts | null;
  /** ส่ง ISO "YYYY-MM-DD" (ค.ศ.) เมื่อเลือกครบ 3 ช่อง · ส่ง "" ถ้ายังเลือกไม่ครบ */
  onChange?: (iso: string) => void;
  /** เรียกเมื่อโฟกัสออกจากทั้ง 3 ช่อง */
  onBlur?: () => void;
  /** ปีน้อยสุดในรายการ (ค.ศ.) ตั้งต้น = maxYear − 100 */
  minYear?: number;
  /**
   * ปีมากสุดในรายการ (ค.ศ.) ตั้งต้น = ปีการศึกษาที่รับสมัครใน content.ts
   * (ไม่ใช้ "ปีปัจจุบัน" เพราะต้อง render เหมือนกันทั้ง server และ browser)
   */
  maxYear?: number;
  /** true = แสดงสถานะ error · string = แสดงข้อความ error ใต้ช่อง */
  error?: boolean | string;
  disabled?: boolean;
  /** id ของช่อง "วัน" (Label ของ Field ชี้มาที่ช่องนี้) */
  id?: string;
  /** ชื่อฟิลด์สำหรับส่งฟอร์มแบบ native (ค่า ISO) */
  name?: string;
  className?: string;
};

const toParts = (v: DatePickerProps["value"]): PartialParts =>
  !v ? {} : typeof v === "string" ? (isoToParts(v) ?? {}) : v;

const sameParts = (a: PartialParts, b: PartialParts) =>
  a.d === b.d && a.m === b.m && a.y === b.y;

const DEFAULT_MAX_YEAR = toCE(content.admission.academicYearBE);

const MONTH_OPTIONS: SelectOption[] = THAI_MONTHS.map((label, i) => ({
  value: String(i + 1),
  label,
}));

/**
 * เลือกวันเกิด/วันที่ด้วย 3 dropdown: วัน / เดือน / ปี พ.ศ.
 * เก็บค่าเป็น ค.ศ. (ISO) แต่แสดงปีเป็น พ.ศ.
 * ref ชี้ไปที่ช่อง "วัน"
 */
export const DatePicker = forwardRef<HTMLButtonElement, DatePickerProps>(
  function DatePicker(
    {
      value,
      onChange,
      onBlur,
      minYear,
      maxYear,
      error,
      disabled,
      id,
      name,
      className,
      "aria-describedby": describedBy,
      "aria-labelledby": labelledBy,
      "aria-invalid": ariaInvalid,
      "aria-required": ariaRequired,
    },
    ref,
  ) {
    const autoId = useId();
    const baseId = id ?? autoId;
    const errorId = typeof error === "string" && error ? `${baseId}-error` : undefined;

    // เก็บค่าที่เลือกไม่ครบไว้ภายใน และรับค่าใหม่จาก props เมื่อค่าภายนอกเปลี่ยน (เช่น reset ฟอร์ม)
    const external = toParts(value);
    const [parts, setParts] = useState<PartialParts>(external);
    const [lastExternal, setLastExternal] = useState<PartialParts>(external);
    if (!sameParts(external, lastExternal)) {
      setLastExternal(external);
      const externalEmpty = !external.d && !external.m && !external.y;
      const partsComplete = Boolean(parts.d && parts.m && parts.y);
      // ค่าภายนอกว่างระหว่างที่ผู้ใช้ยังเลือกไม่ครบ = ไม่ต้องล้างค่าที่เลือกอยู่
      if (!(externalEmpty && !partsComplete)) setParts(external);
    }

    const max = maxYear ?? DEFAULT_MAX_YEAR;
    const min = minYear ?? max - 100;

    const yearOptions: SelectOption[] = [];
    for (let y = max; y >= min; y--) yearOptions.push({ value: String(y), label: String(toBE(y)) });

    // ไม่รู้เดือน = 31 วัน · ไม่รู้ปี = ใช้ปีอธิกสุรทิน (ก.พ. 29 วัน)
    const maxDay = parts.m ? daysInMonth(parts.m, parts.y ?? 2000) : 31;
    const dayOptions: SelectOption[] = Array.from({ length: maxDay }, (_, i) => ({
      value: String(i + 1),
      label: String(i + 1),
    }));

    const update = (patch: PartialParts) => {
      const next = { ...parts, ...patch };
      // วันเกินจำนวนวันของเดือนใหม่ = ล้างวัน ให้เลือกใหม่
      if (next.d && next.m && next.d > daysInMonth(next.m, next.y ?? 2000)) next.d = undefined;
      setParts(next);
      const iso = next.d && next.m && next.y ? partsToISO(next as DateParts) : "";
      setLastExternal(toParts(iso));
      onChange?.(iso);
    };

    const invalid = Boolean(error) || ariaInvalid === true || ariaInvalid === "true";
    const describedByAll = cx(describedBy, errorId) || undefined;
    const common = {
      disabled,
      error: invalid,
      "aria-describedby": describedByAll,
      "aria-required": ariaRequired,
    };

    const iso = parts.d && parts.m && parts.y ? partsToISO(parts as DateParts) : "";

    return (
      <div
        role="group"
        aria-labelledby={labelledBy}
        className={cx("w-full", className)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) onBlur?.();
        }}
      >
        <div className="grid grid-cols-7 gap-2">
          <div className="col-span-2">
            <Select
              {...common}
              ref={ref}
              id={baseId}
              aria-label="วัน"
              placeholder="วัน"
              options={dayOptions}
              value={parts.d ? String(parts.d) : ""}
              onChange={(v) => update({ d: Number(v) })}
            />
          </div>
          <div className="col-span-3">
            <Select
              {...common}
              id={`${baseId}-month`}
              aria-label="เดือน"
              placeholder="เดือน"
              options={MONTH_OPTIONS}
              value={parts.m ? String(parts.m) : ""}
              onChange={(v) => update({ m: Number(v) })}
            />
          </div>
          <div className="col-span-2">
            <Select
              {...common}
              id={`${baseId}-year`}
              aria-label="ปี พ.ศ."
              placeholder="ปี พ.ศ."
              options={yearOptions}
              value={parts.y ? String(parts.y) : ""}
              onChange={(v) => update({ y: Number(v) })}
            />
          </div>
        </div>
        {name !== undefined && <input type="hidden" name={name} value={iso} />}
        {errorId && (
          <ErrorText id={errorId} className="mt-1">
            {error}
          </ErrorText>
        )}
      </div>
    );
  },
);
