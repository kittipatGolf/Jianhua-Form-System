"use client";

import {
  forwardRef,
  useId,
  useImperativeHandle,
  useRef,
  type ChangeEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cx } from "@/lib/cx";
import {
  caretAfterDigits,
  formatMask,
  maskMaxLength,
  unmask,
  type MaskType,
} from "@/lib/mask";
import { HelperText } from "./HelperText";
import { Icon, type IconName } from "./Icon";
import { controlClass, readOnlyClass } from "./styles";

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & {
  /**
   * ใส่ขีดอัตโนมัติขณะพิมพ์
   * - "id13": x-xxxx-xxxxx-xx-x · "phone": 0xx-xxx-xxxx
   * onChange จะได้ค่าที่ใส่ขีดแล้ว ใช้ `unmask()` จาก "@/lib/mask" เพื่อตัดขีดออก
   */
  mask?: MaskType;
  /** ข้อความแนะนำสั้น ๆ ใต้ช่อง ผูก aria-describedby ให้อัตโนมัติ */
  hint?: ReactNode;
  /** ไอคอนในช่องด้านซ้าย เช่น "search" ในช่องค้นหาของ CMS */
  iconLeft?: IconName;
};

/**
 * ช่องกรอกข้อความ
 * สถานะมาจาก props มาตรฐาน: disabled, readOnly, aria-invalid (error)
 * ใช้กับ react-hook-form ได้ทั้ง register() และ Controller
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    mask,
    hint,
    iconLeft,
    className,
    id,
    type = "text",
    value,
    defaultValue,
    onChange,
    onKeyDown,
    inputMode,
    maxLength,
    autoComplete,
    "aria-describedby": describedBy,
    ...rest
  },
  ref,
) {
  const innerRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => innerRef.current as HTMLInputElement);

  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const ariaDescribedBy = cx(describedBy, hintId) || undefined;

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (!mask || e.defaultPrevented) return;
    // ลบข้ามขีด: ถ้า caret อยู่หลัง/หน้าขีด ให้ขยับข้ามขีดก่อน เพื่อให้ลบตัวเลขได้จริง
    const el = e.currentTarget;
    const start = el.selectionStart;
    if (start === null || start !== el.selectionEnd) return;
    if (e.key === "Backspace" && el.value[start - 1] === "-") {
      el.setSelectionRange(start - 1, start - 1);
    } else if (e.key === "Delete" && el.value[start] === "-") {
      el.setSelectionRange(start + 1, start + 1);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (mask) {
      const el = e.target;
      const caret = el.selectionStart ?? el.value.length;
      const digitsBeforeCaret = unmask(el.value.slice(0, caret)).length;
      const formatted = formatMask(el.value, mask);
      if (formatted !== el.value) {
        el.value = formatted;
        const pos = caretAfterDigits(formatted, digitsBeforeCaret);
        el.setSelectionRange(pos, pos);
      }
    }
    onChange?.(e);
  };

  const maskProps = mask
    ? {
        inputMode: inputMode ?? ("numeric" as const),
        maxLength: maxLength ?? maskMaxLength(mask),
        autoComplete: autoComplete ?? (mask === "phone" ? "tel" : "off"),
      }
    : { inputMode, maxLength, autoComplete };

  const format = (v: typeof value) =>
    mask && typeof v === "string" ? formatMask(v, mask) : v;

  const input = (
    <input
      {...rest}
      {...maskProps}
      ref={innerRef}
      id={inputId}
      type={type}
      value={format(value)}
      defaultValue={format(defaultValue)}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      aria-describedby={ariaDescribedBy}
      className={cx(controlClass, readOnlyClass, iconLeft && "ps-10", className)}
    />
  );

  const control = iconLeft ? (
    <div className="relative">
      <Icon
        name={iconLeft}
        className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-text-muted"
      />
      {input}
    </div>
  ) : (
    input
  );

  if (!hint) return control;
  return (
    <div className="flex flex-col gap-1">
      {control}
      <HelperText id={hintId}>{hint}</HelperText>
    </div>
  );
});
