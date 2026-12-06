"use client";

import { useRef, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "@/lib/cx";

export type TabItem = {
  value: string;
  label: ReactNode;
  /** ตัวเลขท้ายแท็บ เช่น จำนวนรายการ */
  count?: number;
  disabled?: boolean;
  /** id ของ panel ที่แท็บนี้ควบคุม (ใส่เพื่อผูก aria-controls) */
  panelId?: string;
};

export type TabsProps = Omit<HTMLAttributes<HTMLDivElement>, "onChange"> & {
  /** รายการแท็บ */
  items: readonly TabItem[];
  /** แท็บที่เลือกอยู่ */
  value: string;
  /** ส่ง value ของแท็บที่เลือก */
  onChange: (value: string) => void;
};

/**
 * แถบแท็บ (role="tablist") แสดงเนื้อหาของแต่ละแท็บเอง โดยใส่ role="tabpanel" + id ตาม panelId
 * คีย์บอร์ด: ←/→ เลื่อนแท็บ, Home/End ไปแท็บแรก/สุดท้าย
 */
export function Tabs({ items, value, onChange, className, ...rest }: TabsProps) {
  const listRef = useRef<HTMLDivElement>(null);

  const focusTab = (index: number) => {
    const item = items[index];
    if (!item) return;
    onChange(item.value);
    listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[index]?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const enabled = items.map((it, i) => (it.disabled ? -1 : i)).filter((i) => i >= 0);
    const pos = enabled.indexOf(items.findIndex((it) => it.value === value));
    let next: number | undefined;
    if (e.key === "ArrowRight") next = enabled[(pos + 1) % enabled.length];
    else if (e.key === "ArrowLeft") next = enabled[(pos - 1 + enabled.length) % enabled.length];
    else if (e.key === "Home") next = enabled[0];
    else if (e.key === "End") next = enabled[enabled.length - 1];
    if (next === undefined) return;
    e.preventDefault();
    focusTab(next);
  };

  return (
    <div
      {...rest}
      ref={listRef}
      role="tablist"
      onKeyDown={handleKeyDown}
      className={cx("flex gap-1 overflow-x-auto border-b border-border", className)}
    >
      {items.map((item) => {
        const selected = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={item.panelId}
            tabIndex={selected ? 0 : -1}
            disabled={item.disabled}
            onClick={() => onChange(item.value)}
            className={cx(
              "focus-ring -mb-px inline-flex min-h-touch shrink-0 items-center gap-2 border-b-2 px-4 text-body whitespace-nowrap",
              "disabled:cursor-not-allowed disabled:text-text-muted",
              selected
                ? "border-primary font-medium text-primary-text"
                : "border-transparent text-text-muted hover:text-text",
            )}
          >
            {item.label}
            {item.count !== undefined && (
              <span
                className={cx(
                  "rounded-pill px-2 text-caption",
                  selected ? "bg-primary-subtle text-primary-text" : "bg-surface-muted text-text-muted",
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
