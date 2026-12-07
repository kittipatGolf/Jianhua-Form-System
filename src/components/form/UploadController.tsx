"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useController, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import type { FileRef } from "@/types/file";
import { FileUpload, type UploadedFile } from "@/components/ui";
import { isFileRef, isUploadedFile } from "@/lib/file";
import { messages } from "@/lib/validation/messages";
import type { FieldControlProps } from "./field-a11y";
import { PhotoUpload1in } from "./PhotoUpload1in";

/** ฟังก์ชันอัปโหลด 1 ไฟล์ คืน FileRef (หน้าเว็บส่ง uploadFile จาก "@/api") */
export type UploadFn = (file: File) => Promise<FileRef>;

const UploadContext = createContext<UploadFn | null>(null);

/**
 * ส่งฟังก์ชันอัปโหลดให้ช่องแนบไฟล์ทุกช่องข้างใน (UploadController, ConditionalUpload, AddressGroup withUpload)
 * มี provider: เลือกไฟล์แล้วอัปโหลดทันทีและเก็บ FileRef ในฟอร์ม · ไม่มี provider: เก็บ File ตามเดิม
 */
export function FileUploadProvider({ upload, children }: { upload: UploadFn; children: ReactNode }) {
  return <UploadContext.Provider value={upload}>{children}</UploadContext.Provider>;
}

/** ค่าในฟอร์ม (File / FileRef / {name, url}) → ค่าที่ช่องแนบไฟล์แสดง */
function toDisplay(v: unknown): File | UploadedFile | null {
  if (typeof File !== "undefined" && v instanceof File) return v;
  if (isFileRef(v)) return { name: v.name, size: v.size, url: v.url ?? "" };
  if (isUploadedFile(v)) return v;
  return null;
}

/**
 * อัปโหลดทันทีที่เลือกไฟล์แล้วส่งผลให้ commit · ไม่มี provider = ส่ง File ให้ commit ตรง ๆ
 * ผลอัปโหลดที่มาช้ากว่าการเลือกครั้งใหม่ (หรือหลัง unmount) ถูกทิ้ง
 */
function useImmediateUpload(commit: (value: File | FileRef | null) => void) {
  const upload = useContext(UploadContext);
  const [pending, setPending] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const latest = useRef(0);

  useEffect(
    () => () => {
      latest.current += 1;
    },
    [],
  );

  const change = (file: File | null) => {
    const request = ++latest.current;
    setError(null);
    if (!file || !upload) {
      setPending(null);
      commit(file);
      return;
    }
    setPending(file);
    upload(file).then(
      (uploaded) => {
        if (request !== latest.current) return;
        setPending(null);
        commit(uploaded);
      },
      () => {
        if (request !== latest.current) return;
        setPending(null);
        setError(messages.uploadFailed);
      },
    );
  };

  return { pending, error, change };
}

export type UploadControllerProps<T extends FieldValues> = Partial<FieldControlProps> & {
  /** control จาก useForm() */
  control: Control<T>;
  /** ฟิลด์ไฟล์ (ค่า FileRef | null) */
  name: FieldPath<T>;
  /** "file" = FileUpload (ตั้งต้น) · "photo1in" = PhotoUpload1in */
  kind?: "file" | "photo1in";
  /** ชนิดไฟล์ (เฉพาะ kind="file" ตั้งต้นตาม FileUpload: .jpg,.jpeg,.png,.pdf) */
  accept?: string;
  /** ขนาดไฟล์สูงสุด (MB) เฉพาะ kind="file" ตั้งต้น 5 */
  maxSizeMB?: number;
  disabled?: boolean;
  className?: string;
};

/**
 * ช่องแนบไฟล์ที่ผูกกับ react-hook-form (ไม่มีป้าย: วางใน Field / FormRow)
 * ใต้ <FileUploadProvider> อัปโหลดทันทีที่เลือกไฟล์ แสดงสถานะกำลังอัปโหลด แล้วเก็บ FileRef
 * อัปโหลดไม่สำเร็จ: ค่าเดิมไม่เปลี่ยนและแสดง "อัปโหลดไม่สำเร็จ กรุณาลองใหม่"
 */
export function UploadController<T extends FieldValues>({
  control,
  name,
  kind = "file",
  accept,
  maxSizeMB,
  disabled,
  className,
  ...a11y
}: UploadControllerProps<T>) {
  const {
    field: { ref, value: fieldValue, onChange, onBlur },
  } = useController({ control, name });
  const { pending, error: uploadError, change } = useImmediateUpload(onChange);

  const value = pending ?? toDisplay(fieldValue);

  if (kind === "photo1in") {
    return (
      <PhotoUpload1in
        {...a11y}
        ref={ref}
        value={value}
        onChange={change}
        onBlur={onBlur}
        error={uploadError ?? undefined}
        disabled={disabled || pending !== null}
        className={className}
      />
    );
  }

  return (
    <FileUpload
      {...a11y}
      ref={ref}
      value={value}
      onChange={change}
      onBlur={onBlur}
      uploading={pending !== null}
      error={uploadError ?? undefined}
      accept={accept}
      maxSizeMB={maxSizeMB}
      disabled={disabled}
      className={className}
    />
  );
}
