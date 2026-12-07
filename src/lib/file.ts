/**
 * ตรวจไฟล์ฝั่ง client (ชนิด + ขนาด) ใช้ร่วมกันระหว่าง FileUpload, PhotoUpload1in และ zod schema
 */

import type { FileRef } from "@/types/file";

/** ไฟล์ที่อัปโหลดไว้แล้วบน server */
export type UploadedFile = { name: string; url: string; size?: number };

/** ค่าที่ api.uploadFile() คืนมา (ฟอร์มและร่างเก็บค่านี้ ไม่เก็บ File) */
export function isFileRef(v: unknown): v is FileRef {
  return (
    typeof v === "object" &&
    v !== null &&
    typeof (v as FileRef).id === "string" &&
    typeof (v as FileRef).name === "string" &&
    typeof (v as FileRef).size === "number" &&
    typeof (v as FileRef).mime === "string"
  );
}

export const isUploadedFile = (v: unknown): v is UploadedFile =>
  typeof v === "object" && v !== null && "url" in v && "name" in v;

/** แสดงขนาดไฟล์ เช่น 834000 → "814 KB" */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** ".jpg,.jpeg,image/png" → "JPG, JPEG, PNG" */
export function describeAccept(accept: string): string {
  const names = accept
    .split(",")
    .map((s) => s.trim().replace(/^\./, "").replace(/^.*\//, "").toUpperCase())
    .filter((s) => s && s !== "*");
  return [...new Set(names)].join(", ");
}

/** ไฟล์ตรงกับ accept ไหม (รองรับนามสกุล ".pdf", MIME "image/png" และ "image/*") */
export function matchesAccept(file: { name: string; type: string }, accept: string): boolean {
  const rules = accept
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (rules.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return rules.some((rule) => {
    if (rule.startsWith(".")) return name.endsWith(rule);
    if (rule.endsWith("/*")) return type.startsWith(rule.slice(0, -1));
    return type === rule;
  });
}

/** ตรวจชนิดและขนาด: คืน "type" | "size" เมื่อไม่ผ่าน, null เมื่อผ่าน */
export function checkFile(
  file: { name: string; type: string; size: number },
  accept: string,
  maxSizeMB: number,
): "type" | "size" | null {
  if (!matchesAccept(file, accept)) return "type";
  if (file.size > maxSizeMB * 1024 * 1024) return "size";
  return null;
}
