"use client";

import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type FocusEvent,
  type KeyboardEvent,
} from "react";
import { cx } from "@/lib/cx";
import { ErrorText } from "./HelperText";
import { Icon, type IconName } from "./Icon";
import { controlClass } from "./styles";

export type SelectOption = { value: string; label: string; disabled?: boolean };

export type SelectProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "value" | "defaultValue" | "onChange" | "onBlur" | "children" | "type"
> & {
  /** ตัวเลือก */
  options: readonly SelectOption[];
  /** ค่าที่เลือก (controlled) ใช้ "" = ยังไม่เลือก */
  value?: string;
  /** ค่าเริ่มต้น (uncontrolled) */
  defaultValue?: string;
  /** เรียกเมื่อเลือกตัวเลือก ส่ง value ของตัวเลือก */
  onChange?: (value: string) => void;
  /** เรียกเมื่อโฟกัสออกจาก Select ทั้งชุด (ใช้กับ react-hook-form เพื่อ mark touched) */
  onBlur?: () => void;
  /** ข้อความตอนยังไม่เลือก (ตั้งต้น "++เลือก++") */
  placeholder?: string;
  /** มีช่องค้นหาในรายการ: ใช้กับรายการยาว เช่น เชื้อชาติ สัญชาติ ศาสนา จังหวัด */
  searchable?: boolean;
  /** true = แสดงสถานะ error · string = แสดงสถานะ error พร้อมข้อความใต้ช่อง */
  error?: boolean | string;
  /** ชื่อฟิลด์สำหรับส่งฟอร์มแบบ native (สร้าง input hidden ให้) */
  name?: string;
  /** ไอคอนหน้าข้อความ เช่น "calendar" ในตัวเลือกปีการศึกษาของ CMS */
  iconLeft?: IconName;
};

/**
 * Dropdown เลือกค่าเดียว (ARIA combobox + listbox)
 * คีย์บอร์ด: ↑/↓ เลื่อน · Enter/Space เลือก · Esc ปิด · Home/End · พิมพ์ตัวอักษรเพื่อกระโดด
 * ref ชี้ไปที่ปุ่มเปิดรายการ (react-hook-form ใช้ focus ช่องที่ error ได้)
 */
export const Select = forwardRef<HTMLButtonElement, SelectProps>(function Select(
  {
    options,
    value,
    defaultValue = "",
    onChange,
    onBlur,
    placeholder = "++เลือก++",
    searchable = false,
    error,
    name,
    iconLeft,
    id,
    disabled,
    className,
    onKeyDown,
    "aria-describedby": describedBy,
    "aria-invalid": ariaInvalid,
    ...rest
  },
  ref,
) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const current = value ?? internalValue;

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  useImperativeHandle(ref, () => triggerRef.current as HTMLButtonElement);

  const autoId = useId();
  const baseId = id ?? autoId;
  const listId = `${baseId}-listbox`;
  const errorId = typeof error === "string" && error ? `${baseId}-error` : undefined;
  const optionId = (i: number) => `${baseId}-opt-${i}`;

  const q = query.trim().toLowerCase();
  const filtered =
    searchable && q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
  const selected = options.find((o) => o.value === current);
  const invalid = Boolean(error) || ariaInvalid === true || ariaInvalid === "true";

  const firstEnabled = (list: readonly SelectOption[]) =>
    list.findIndex((o) => !o.disabled);

  const openList = () => {
    if (disabled) return;
    const selectedIndex = options.findIndex((o) => o.value === current);
    setQuery("");
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : firstEnabled(options));
    setOpen(true);
  };

  const closeList = (focusTrigger = true) => {
    setOpen(false);
    if (focusTrigger) triggerRef.current?.focus();
  };

  const commit = (option: SelectOption | undefined) => {
    if (!option || option.disabled) return;
    if (value === undefined) setInternalValue(option.value);
    onChange?.(option.value);
    closeList();
  };

  /** เลื่อนไปตัวถัดไปที่ไม่ disabled */
  const move = (from: number, step: 1 | -1) => {
    const n = filtered.length;
    if (n === 0) return -1;
    let i = from;
    for (let k = 0; k < n; k++) {
      i = (i + step + n) % n;
      if (!filtered[i].disabled) return i;
    }
    return from;
  };

  // ช่องค้นหาได้โฟกัสเมื่อเปิดรายการ
  useEffect(() => {
    if (open && searchable) searchRef.current?.focus();
  }, [open, searchable]);

  // เลื่อนรายการให้เห็นตัวที่ active
  useEffect(() => {
    if (!open || activeIndex < 0) return;
    listRef.current
      ?.querySelector(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex]);

  // คลิกนอก Select = ปิด
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  /** คีย์ที่ใช้ร่วมกันระหว่างปุ่ม (ไม่มีช่องค้นหา) และช่องค้นหา */
  const handleListKeys = (e: KeyboardEvent<HTMLElement>): boolean => {
    switch (e.key) {
      case "ArrowDown":
        setActiveIndex((i) => move(i, 1));
        return true;
      case "ArrowUp":
        setActiveIndex((i) => move(i, -1));
        return true;
      case "Home":
        setActiveIndex(firstEnabled(filtered));
        return true;
      case "End": {
        const last = [...filtered].reverse().findIndex((o) => !o.disabled);
        setActiveIndex(last < 0 ? -1 : filtered.length - 1 - last);
        return true;
      }
      case "Enter":
        commit(filtered[activeIndex]);
        return true;
      case "Escape":
        closeList();
        return true;
      default:
        return false;
    }
  };

  const handleTriggerKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || disabled) return;

    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openList();
      }
      return;
    }
    if (searchable) return;

    if (e.key === " ") {
      e.preventDefault();
      commit(filtered[activeIndex]);
      return;
    }
    if (e.key === "Tab") {
      setOpen(false);
      return;
    }
    if (handleListKeys(e)) {
      e.preventDefault();
      return;
    }
    // พิมพ์ตัวอักษร: กระโดดไปตัวเลือกแรกที่ขึ้นต้นด้วยตัวนั้น
    if (e.key.length === 1) {
      const ch = e.key.toLowerCase();
      const start = activeIndex + 1;
      const order = [...filtered.slice(start), ...filtered.slice(0, start)];
      const hit = order.find((o) => !o.disabled && o.label.toLowerCase().startsWith(ch));
      if (hit) setActiveIndex(filtered.indexOf(hit));
    }
  };

  const handleSearchKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Tab") {
      setOpen(false);
      return;
    }
    if (handleListKeys(e)) e.preventDefault();
  };

  const handleRootBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (rootRef.current?.contains(e.relatedTarget as Node | null)) return;
    setOpen(false);
    onBlur?.();
  };

  const activeDescendant =
    open && activeIndex >= 0 && filtered[activeIndex] ? optionId(activeIndex) : undefined;

  return (
    <div ref={rootRef} className="relative w-full" onBlur={handleRootBlur}>
      <button
        {...rest}
        ref={triggerRef}
        id={baseId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={searchable ? undefined : activeDescendant}
        aria-invalid={invalid || undefined}
        aria-describedby={cx(describedBy, errorId) || undefined}
        disabled={disabled}
        onClick={() => (open ? closeList() : openList())}
        onKeyDown={handleTriggerKeyDown}
        className={cx(
          controlClass,
          "flex items-center justify-between gap-2 text-start",
          className,
        )}
      >
        <span className="flex min-w-0 items-center gap-2">
          {iconLeft && <Icon name={iconLeft} className="shrink-0 text-text" />}
          <span className={cx("truncate", !selected && "text-text-muted")}>
            {selected ? selected.label : placeholder}
          </span>
        </span>
        <Icon
          name="chevron-down"
          className={cx("text-text-muted transition-transform", open && "rotate-180")}
        />
      </button>

      {name !== undefined && <input type="hidden" name={name} value={current} />}

      {open && (
        <div className="absolute inset-x-0 top-full z-30 mt-1 rounded-input border border-border bg-surface shadow-overlay">
          {searchable && (
            <div className="border-b border-border p-2">
              <div className="relative">
                <Icon
                  name="search"
                  size="sm"
                  className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-text-muted"
                />
                <input
                  ref={searchRef}
                  type="text"
                  role="combobox"
                  aria-label="ค้นหาตัวเลือก"
                  aria-autocomplete="list"
                  aria-expanded
                  aria-controls={listId}
                  aria-activedescendant={activeDescendant}
                  value={query}
                  onChange={(e) => {
                    const nextQuery = e.target.value;
                    const nq = nextQuery.trim().toLowerCase();
                    const next = nq
                      ? options.filter((o) => o.label.toLowerCase().includes(nq))
                      : options;
                    setQuery(nextQuery);
                    setActiveIndex(firstEnabled(next));
                  }}
                  onKeyDown={handleSearchKeyDown}
                  placeholder="ค้นหา"
                  className={cx(controlClass, "ps-9")}
                />
              </div>
            </div>
          )}
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-labelledby={baseId}
            className="max-h-72 overflow-y-auto py-1"
          >
            {filtered.length === 0 && (
              <li role="presentation" className="px-3 py-2 text-secondary text-text-muted">
                ไม่พบข้อมูล
              </li>
            )}
            {filtered.map((option, i) => {
              const isSelected = option.value === current;
              return (
                <li
                  key={option.value}
                  id={optionId(i)}
                  data-index={i}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={option.disabled || undefined}
                  onPointerDown={(e) => e.preventDefault()}
                  onPointerEnter={() => !option.disabled && setActiveIndex(i)}
                  onClick={() => commit(option)}
                  className={cx(
                    "flex min-h-touch cursor-pointer items-center justify-between gap-2 px-3 text-body",
                    i === activeIndex && "bg-primary-subtle",
                    isSelected && "font-medium text-primary-text",
                    option.disabled && "cursor-not-allowed text-text-muted",
                  )}
                >
                  <span>{option.label}</span>
                  {isSelected && <Icon name="check" size="sm" />}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {errorId && (
        <ErrorText id={errorId} className="mt-1">
          {error}
        </ErrorText>
      )}
    </div>
  );
});
