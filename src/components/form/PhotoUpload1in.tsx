"use client";

import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type AriaAttributes,
  type ChangeEvent,
} from "react";
import { Button, ErrorText, HelperText, Icon } from "@/components/ui";
import { cx } from "@/lib/cx";
import { checkFile, isUploadedFile, type UploadedFile } from "@/lib/file";
import { messages } from "@/lib/validation/messages";

const ACCEPT = ".jpg,.jpeg,.png";
const MAX_SIZE_MB = 5;

export type PhotoUpload1inProps = Pick<
  AriaAttributes,
  "aria-describedby" | "aria-invalid" | "aria-required" | "aria-labelledby"
> & {
  /** รูปที่เลือก (File) หรือรูปที่อัปโหลดแล้ว ({name, url}) · null = ยังไม่มีรูป */
  value?: File | UploadedFile | null;
  /** ส่งรูปที่ผ่านการตรวจ (JPG/PNG ไม่เกิน 5 MB) หรือ null เมื่อกด "ลบ" */
  onChange?: (file: File | null) => void;
  onBlur?: () => void;
  /** true = สถานะ error · string = แสดงข้อความ error */
  error?: boolean | string;
  disabled?: boolean;
  /** id ของปุ่มหลัก (Label ของ Field ชี้มาที่ปุ่มนี้) */
  id?: string;
  className?: string;
};

/**
 * รูปถ่ายขนาด 1 นิ้ว: กรอบอัตราส่วน 1:1.25 พร้อม preview
 * รับเฉพาะ JPG/PNG ไม่เกิน 5 MB · preview ใช้ object URL และ revoke เมื่อเปลี่ยนรูปหรือ unmount
 * ref ชี้ไปที่ปุ่ม "เลือกรูป"/"เปลี่ยนรูป"
 */
export const PhotoUpload1in = forwardRef<HTMLButtonElement, PhotoUpload1inProps>(
  function PhotoUpload1in(
    {
      value,
      onChange,
      onBlur,
      error,
      disabled,
      id,
      className,
      "aria-describedby": describedBy,
      "aria-invalid": ariaInvalid,
      "aria-required": ariaRequired,
      "aria-labelledby": labelledBy,
    },
    ref,
  ) {
    const inputRef = useRef<HTMLInputElement>(null);
    const imgRef = useRef<HTMLImageElement>(null);
    const [localError, setLocalError] = useState<string | null>(null);

    const autoId = useId();
    const baseId = id ?? autoId;
    const hintId = `${baseId}-hint`;
    const errorId = `${baseId}-error`;
    const errorMessage = localError ?? (typeof error === "string" && error ? error : null);
    const invalid =
      Boolean(errorMessage) || Boolean(error) || ariaInvalid === true || ariaInvalid === "true";

    // preview ของไฟล์ที่เพิ่งเลือก: สร้าง object URL แล้ว revoke ตอนเปลี่ยนรูป/unmount
    useEffect(() => {
      const img = imgRef.current;
      if (!img || !(value instanceof File)) return;
      const url = URL.createObjectURL(value);
      img.src = url;
      return () => URL.revokeObjectURL(url);
    }, [value]);

    const handleInput = (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;
      if (checkFile(file, ACCEPT, MAX_SIZE_MB)) {
        setLocalError(messages.photo1in);
        return;
      }
      setLocalError(null);
      onChange?.(file);
    };

    return (
      <div
        className={cx("flex flex-col gap-1", className)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) onBlur?.();
        }}
      >
        <div className="flex items-end gap-4">
          <div
            className={cx(
              "grid w-photo-1in shrink-0 aspect-photo-1in place-items-center overflow-hidden border bg-surface-muted rounded-card",
              value ? "border-border" : "border-dashed border-border-field",
              invalid && "border-danger",
            )}
          >
            {value ? (
              // eslint-disable-next-line @next/next/no-img-element -- preview จาก object URL ใช้ next/image ไม่ได้
              <img
                ref={imgRef}
                src={isUploadedFile(value) ? value.url : undefined}
                alt="ตัวอย่างรูปถ่าย"
                className="size-full object-cover"
              />
            ) : (
              <span className="flex flex-col items-center gap-1 text-text-muted">
                <Icon name="user" size="lg" />
                <span className="text-caption">รูปถ่าย 1 นิ้ว</span>
              </span>
            )}
          </div>
          <div className="flex flex-col items-start gap-2">
            <Button
              ref={ref}
              id={baseId}
              variant="secondary"
              iconLeft={value ? "image" : "upload"}
              onClick={() => inputRef.current?.click()}
              disabled={disabled}
              aria-describedby={cx(describedBy, errorMessage ? errorId : hintId) || undefined}
              aria-labelledby={labelledBy ? `${labelledBy} ${baseId}` : undefined}
              aria-invalid={invalid || undefined}
              aria-required={ariaRequired}
            >
              {value ? "เปลี่ยนรูป" : "เลือกรูป"}
            </Button>
            {value && (
              <Button
                variant="ghost"
                iconLeft="trash"
                disabled={disabled}
                onClick={() => {
                  setLocalError(null);
                  onChange?.(null);
                }}
              >
                ลบ
              </Button>
            )}
          </div>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          onChange={handleInput}
          disabled={disabled}
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
        />
        {/* ข้อความแนะนำกับ error ใช้ถ้อยคำเดียวกัน จึงแสดงอย่างใดอย่างหนึ่ง */}
        {!errorMessage && <HelperText id={hintId}>{messages.photo1in}</HelperText>}
        {errorMessage && <ErrorText id={errorId}>{errorMessage}</ErrorText>}
      </div>
    );
  },
);
