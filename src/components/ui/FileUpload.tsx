"use client";

import {
  forwardRef,
  useId,
  useRef,
  useState,
  type AriaAttributes,
  type ChangeEvent,
  type DragEvent,
  type ReactNode,
} from "react";
import { cx } from "@/lib/cx";
import {
  checkFile,
  describeAccept,
  formatFileSize,
  isUploadedFile,
  type UploadedFile,
} from "@/lib/file";
import { messages } from "@/lib/validation/messages";
import { Button } from "./Button";
import { ErrorText, HelperText } from "./HelperText";
import { Icon } from "./Icon";

export type { UploadedFile };

export type FileUploadProps = Pick<
  AriaAttributes,
  "aria-describedby" | "aria-invalid" | "aria-required" | "aria-labelledby"
> & {
  /** ชนิดไฟล์ที่รับ (ตั้งต้น ".jpg,.jpeg,.png,.pdf") รองรับทั้งนามสกุลและ MIME เช่น "image/*" */
  accept?: string;
  /** ขนาดไฟล์สูงสุด (MB) ตั้งต้น 5 */
  maxSizeMB?: number;
  /** ไฟล์ที่เลือก (File) หรือไฟล์ที่อัปโหลดไว้แล้ว ({name, url}) · null = ยังไม่มีไฟล์ */
  value?: File | UploadedFile | null;
  /** ส่งไฟล์ที่ผ่านการตรวจชนิด/ขนาดแล้ว หรือ null เมื่อกด "ลบ" */
  onChange?: (file: File | null) => void;
  /** เรียกเมื่อโฟกัสออกจาก component */
  onBlur?: () => void;
  /** ความคืบหน้าการอัปโหลด 0–100 (parent เป็นคนอัปโหลด) · ไม่ส่ง = ไม่ได้อัปโหลดอยู่ */
  progress?: number;
  /** กำลังอัปโหลดแต่ไม่รู้ความคืบหน้า (แถบวิ่งไม่แสดง %) */
  uploading?: boolean;
  /** true = สถานะ error · string = แสดงข้อความ error (เช่น จาก zod หรืออัปโหลดไม่สำเร็จ) */
  error?: boolean | string;
  /** หัวข้อในกล่องอัปโหลด เช่น "สำเนาทะเบียนบ้าน" */
  label?: ReactNode;
  disabled?: boolean;
  /** id ของปุ่มหลัก (Label ของ Field ชี้มาที่ปุ่มนี้) */
  id?: string;
  className?: string;
};

type Status = "empty" | "uploading" | "success";

/**
 * อัปโหลดไฟล์ 1 ไฟล์: เลือกจากเครื่องหรือลากมาวาง
 * สถานะ: empty · dragover · uploading (progress) · success · error
 * ตรวจชนิดและขนาดไฟล์ฝั่ง client ก่อนส่ง onChange
 * ref ชี้ไปที่ปุ่มหลัก ("เลือกไฟล์" หรือ "เปลี่ยน")
 */
export const FileUpload = forwardRef<HTMLButtonElement, FileUploadProps>(function FileUpload(
  {
    accept = ".jpg,.jpeg,.png,.pdf",
    maxSizeMB = 5,
    value,
    onChange,
    onBlur,
    progress,
    uploading = false,
    error,
    label,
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
  const [dragOver, setDragOver] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const autoId = useId();
  const baseId = id ?? autoId;
  const hintId = `${baseId}-hint`;
  const errorId = `${baseId}-error`;

  const errorMessage = localError ?? (typeof error === "string" && error ? error : null);
  const invalid =
    Boolean(errorMessage) || Boolean(error) || ariaInvalid === true || ariaInvalid === "true";

  const status: Status =
    uploading || (progress !== undefined && progress < 100) ? "uploading" : value ? "success" : "empty";

  const acceptText = describeAccept(accept);
  const ariaDescribedBy = cx(describedBy, hintId, errorMessage && errorId) || undefined;

  const pick = () => inputRef.current?.click();

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    const problem = checkFile(file, accept, maxSizeMB);
    if (problem) {
      setLocalError(
        problem === "type" ? messages.fileType(acceptText) : messages.fileSize(maxSizeMB),
      );
      return;
    }
    setLocalError(null);
    onChange?.(file);
  };

  const handleInput = (e: ChangeEvent<HTMLInputElement>) => {
    handleFile(e.target.files?.[0]);
    // ล้างค่า เพื่อให้เลือกไฟล์เดิมซ้ำได้
    e.target.value = "";
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    if (disabled || status === "uploading") return;
    handleFile(e.dataTransfer.files?.[0]);
  };

  const remove = () => {
    setLocalError(null);
    onChange?.(null);
  };

  const fileName = value ? value.name : "";
  const fileSize = value?.size;
  const isImage = /\.(jpe?g|png|gif|webp|heic)$/i.test(fileName);

  return (
    <div
      className={cx("flex w-full flex-col gap-1", className)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) onBlur?.();
      }}
    >
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled && status !== "uploading") setDragOver(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragOver(false);
        }}
        onDrop={handleDrop}
        data-state={dragOver ? "dragover" : status}
        className={cx(
          "border bg-surface p-4 transition-colors rounded-card",
          status === "empty" ? "border-dashed border-border-field" : "border-border",
          dragOver && "border-solid border-primary bg-primary-subtle",
          invalid && !dragOver && "border-danger",
          disabled && "bg-surface-muted",
        )}
      >
        {status === "empty" && (
          <div className="flex flex-col items-center gap-3 py-2 text-center md:flex-row md:text-start">
            <span className="grid size-touch shrink-0 place-items-center rounded-pill bg-primary-subtle text-primary-text">
              <Icon name="upload" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
              {label && <span className="text-body-medium text-text">{label}</span>}
              <span className="text-secondary text-text-muted">
                {dragOver ? "ปล่อยไฟล์ที่นี่" : "ลากไฟล์มาวาง หรือกดเลือกไฟล์"}
              </span>
            </div>
            <Button
              ref={ref}
              id={baseId}
              variant="secondary"
              iconLeft="upload"
              onClick={pick}
              disabled={disabled}
              aria-describedby={ariaDescribedBy}
              aria-labelledby={labelledBy}
              aria-invalid={invalid || undefined}
              aria-required={ariaRequired}
            >
              เลือกไฟล์
            </Button>
          </div>
        )}

        {status === "uploading" && (
          <div className="flex flex-col gap-2" aria-busy="true">
            <div className="flex items-center gap-2">
              <Icon name="loader" className="animate-spin text-primary-text" />
              <span className="min-w-0 flex-1 truncate text-body">{fileName}</span>
              {progress !== undefined && (
                <span className="text-secondary text-text-muted">{Math.round(progress)}%</span>
              )}
            </div>
            <div
              role="progressbar"
              aria-label={`กำลังอัปโหลด ${fileName}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress !== undefined ? Math.round(progress) : undefined}
              className="h-1 w-full overflow-hidden bg-surface-muted rounded-pill"
            >
              <div
                className={cx("h-full bg-primary transition-[width]", progress === undefined && "animate-pulse")}
                style={{ width: `${progress === undefined ? 100 : Math.min(100, Math.max(0, progress))}%` }}
              />
            </div>
          </div>
        )}

        {status === "success" && value && (
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <span className="grid size-touch shrink-0 place-items-center rounded-pill bg-success-bg text-success">
                <Icon name={isImage ? "image" : "file"} />
              </span>
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-body text-text">{fileName}</span>
                <span className="flex items-center gap-1 text-caption text-success">
                  <Icon name="check-circle" size="sm" />
                  แนบไฟล์แล้ว{fileSize !== undefined && ` · ${formatFileSize(fileSize)}`}
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              {isUploadedFile(value) && value.url && (
                <Button
                  href={value.url}
                  variant="ghost"
                  iconLeft="eye"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ดูไฟล์
                </Button>
              )}
              <Button
                ref={ref}
                id={baseId}
                variant="secondary"
                onClick={pick}
                disabled={disabled}
                aria-describedby={ariaDescribedBy}
                aria-invalid={invalid || undefined}
              >
                เปลี่ยน
              </Button>
              <Button
                variant="ghost"
                iconLeft="trash"
                onClick={remove}
                disabled={disabled}
                aria-label={`ลบไฟล์ ${fileName}`}
              >
                ลบ
              </Button>
            </div>
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleInput}
        disabled={disabled}
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
      />

      <HelperText id={hintId}>
        รองรับไฟล์ {acceptText} ขนาดไม่เกิน {maxSizeMB} MB
      </HelperText>
      {errorMessage && <ErrorText id={errorId}>{errorMessage}</ErrorText>}
    </div>
  );
});
